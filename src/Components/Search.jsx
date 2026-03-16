import React from "react";

const Search = ({searchTerm, setSearchTerm}) =>{
    return(
        <div className="search">
            <div>
                <img src="search-icon.svg" alt="Search" />

                <input type="text"
                placeholder="Search through thousends of movies" 
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}/>
            </div>
        </div>
    )
}

export default Search;