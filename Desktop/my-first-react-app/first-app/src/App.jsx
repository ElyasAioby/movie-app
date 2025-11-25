import {  useEffect, useState } from "react";
import Search from "./Components/Search";
import Moviecard from "./Components/MovieCard";
import { useDebounce } from 'react-use';
import { getTrendingMovies, updateSearchCount } from "./appwrite";


const API_BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI0NmMyZDEyY2Y5NTUzZTA2ZjViMzVmMGM5OGEyODI1OSIsIm5iZiI6MTc2Mjg0MTEzOS44NDA5OTk4LCJzdWIiOiI2OTEyZDIzM2FkOWU3NjZmNTM0Yzg3MjUiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.jmPE3EOXsAyKCBkF1VuhxmYwQfaI2dbU0Hm8VbBBEK0';

const API_OPTIONS = {
  method:'GET',
  headers:{
    accept:'application/json',
    Authorization:`Bearer ${API_KEY}`,
  }
}

const App = () =>{
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessege, setErrorMessege] = useState('');
  const [trendingMovies, setTrendingMovies] = useState([])
  const [movieList, setMovieList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [debouncedSearchTerm , setDebouncedSearchTerm] = useState();
  
  // debounce the search term to prevent making too many API requests
  // by waiting for the user to stop typing for 500ms
  useDebounce(() => setDebouncedSearchTerm(searchTerm), 500,[searchTerm])

  const featchMovies = async (query = '') =>{
    setIsLoading(true);
    setErrorMessege('');

    try{
     const endpoint = query 
     ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
     : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
      
     const response = await fetch(endpoint,API_OPTIONS);
     if(!response.ok){
      throw new Error('Field to fetch movie.');
     }

     const data = await response.json();

     if(data.Response === 'false'){
      setErrorMessege(data.Error || 'Failed to fetch movie.');
      setMovieList([]);
      return;
    }

      setMovieList(data.results || [] );  
      if(query && data.results.length > 0){
      await updateSearchCount(query, data.results[0]);
     }
     
    }catch (error){
      setErrorMessege(`Error Featching Movie.Please try agin.${error}`);
    }finally{
      setIsLoading(false);
    }
  }

  
  const loadTrendingMovies = async () => {
    try{
      const movies = await getTrendingMovies();

      setTrendingMovies(movies)
      console.log('set trending movies',setTrendingMovies(movies))
      console.log('get trending movies',movies)
    }catch (error) {
      console.error(`Error fetching trending movies: ${error}`)
    }
  }


  useEffect(() =>{
      featchMovies(debouncedSearchTerm);
  }, [debouncedSearchTerm])

  useEffect( () => {
    loadTrendingMovies();
  },[])

  return(
    <main>
      <div className="pattern"/>

      <div className="wrapper">
        <header>
          <img src="hero.png" alt="" />
          <h1>Find <span className="text-gradient">Movies</span>  You'll  Enjoy Without the Hassle</h1>
          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm}/>
        </header>

        {trendingMovies.length > 0 && (
          <section className="trending">
            <h2>Trending Movies</h2>

            <ul>
              {trendingMovies.map((movie, index) => (
                <li key={movie.$id}>
                  <p>{index +1}</p>
                  <img src={movie.poster_url} alt={movie.title} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="all-movies">
          <h2>All Movies</h2>

          {isLoading ? (<p className="text-white">
            Loading...
          </p>)
          : errorMessege ? (
            <p className="text-red-500">{errorMessege}</p>
          ): 
          <ul>
            {movieList.map((movie) => (
              <Moviecard key={movie.id} movie={movie}/>
            ))}
          </ul>}
        </section>
      </div>
    </main>
  )
}

export default App;