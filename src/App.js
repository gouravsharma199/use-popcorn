import { useEffect, useState , useRef } from "react";
import "./index.css";
import StarRating from "./StarRating" ;


const average = (arr) =>
  arr.reduce((acc, cur, i, arr) => acc + cur / arr.length, 0);
  
  const KEY = "5984069d";
  // const name = "sdf"

  export default function App() {
    const [query, setQuery] = useState("");
    const [movies, setMovies] = useState([]);
    const [isloading,setIsloading] = useState(false);
    const  [error,setError] = useState("");
    const [selectedId,setSelectedId] = useState(null);
    // const [watched, setWatched] = useState([]);
    const [watched, setWatched] = useState(function(){
      const storedValueLocal = localStorage.getItem("watched");
      return JSON.parse(storedValueLocal);
    });
    
    function handleSelected(Id){
  return setSelectedId((selectedId)=>Id===selectedId?null:Id);
}  

function handleCloseId(Id){
  return setSelectedId(null);
}

function handleAddList(movie){
  setWatched(watched=>[...watched,movie])
}

function handleDelatewatched(id){
  setWatched(watched=>watched.filter(movie=>movie.imdbID!==id));
}

useEffect(function(){
  localStorage.setItem("watched",JSON.stringify(watched));
},[watched]);

useEffect(function(){
  const controller = new AbortController();
  async  function fetchMovies(){
    try{
      setIsloading(true);
      setError("");
    const res= await fetch(`http://www.omdbapi.com/?apikey=${KEY}&s=${query}`,{signal:controller.signal});

    if(!res.ok) throw new Error("something went wrong with  moview data");
    const data = await res.json();
    if(data.Response==="False") throw new Error("Movie not found");
    setMovies(data.Search);
    setIsloading(false);
    setError("");
  }catch (err){
    if(err.nam !== "AbortError" && err.nam === "The user aborted a request."){
        console.log(err.message);
        setError(err.message);

      }
  }finally{
    setIsloading(false);
  }
  }
  if(query.length<1){
    setMovies([]);
    setError("");
    return;
  }
  handleCloseId();

  fetchMovies();
  return function(){
    controller.abort();
  }
},[query]);

  return (
    <>
      <Navabar >
        <Logo/>
        < Search query={query} setQuery={setQuery}/>
        < NumResult movies={movies} />
      </Navabar>
      <Main >
            {/* <Box element={ <MovieList movies={movies}/>}/>
            <Box element={ <>
                  < WatchedSummary watched={watched}  />
                  <WatchedMoviesList watched={watched} />
                </>}/> */}

          <Box movies={movies} >
              {isloading&&<Loading/>}
              {!isloading && !error && <MovieList movies={movies} setSelectedId={handleSelected}/>}
              {error&& <ErrorMsg message={error}/>}
          </Box>
          <Box movie={movies}>
                {selectedId?<MovieDetails selectedId={selectedId} onClose={handleCloseId} onAddlist={handleAddList} watched={watched}/>:<>
                  < WatchedSummary watched={watched}  />
                  <WatchedMoviesList watched={watched} onDelWtch={handleDelatewatched} />
                </>}
          </Box> 

          {/* future Error
          <Box movie={movies}>
  {selectedId && Array.isArray(watched) ? (
    <MovieDetails selectedId={selectedId} onClose={handleCloseId} onAddlist={handleAddList} watched={watched}/>
  ) : (
    <>
      <WatchedSummary watched={watched} />
      <WatchedMoviesList watched={watched} />
    </>
  )}
</Box> */}
      </Main>
      
    </>
  );
}

function Loading(){
  return<div>
    <h1 className="loader">
      Loading...
    </h1>
  </div>
}

function ErrorMsg({message}){
  return<p className="error">
      <span>❌</span>{message}
  </p>
}
function Navabar({children}){
  return<nav className="nav-bar">
      {children}
</nav>
}

function Logo(){
  return <div className="logo">
  <span role="img">🍿</span>
  <h1>usePopcorn</h1>
</div>
}

function Search({query,setQuery}){
  const inputEl = useRef(null);

  useEffect(
    function(){
    function callback(e){
        if(document.activeElement === inputEl.current)return;
      if(e.code === "Enter"){
      inputEl.current.focus();
      setQuery("")
      console.log("enter");
      }
    }

    document.addEventListener("keydown",callback);
    return ()=>document.removeEventListener("keydown",callback);
  },[setQuery]);

  return  (<input
  className="search"
  type="text"
  placeholder="Search movies..."
  value={query}
  onChange={(e) => setQuery(e.target.value)}
  ref={inputEl}
/>)
}

function NumResult({movies}){
  return <p className="num-results">
  Found <strong>{movies.length }</strong> results
</p>
}


function Main({children}){
  return <main className="main">
    {children}
  
</main>
}

function Box({children}){
  const [isOpen, setIsOpen] = useState(true);

  return<div className="box">
  <button
    className="btn-toggle"
    onClick={() => setIsOpen((open) => !open)}
  >
    {isOpen ? "-" : "+"}
  </button>
  {isOpen && (children
    
  )}
</div>
}

function MovieList({movies,setSelectedId}){
  return <ul className="list list-movies">
  {movies?.map((movie) => (
    <Movie movie={movie} key={movie.imdbID} setSelectedId={setSelectedId}/>
  ))}
</ul>
} 

function Movie({movie,setSelectedId}){
  return <li key={movie.imdbID} onClick={()=>setSelectedId(movie.imdbID)}>
  <img src={movie.Poster} alt={`${movie.Title} poster`} />
  <h3>{movie.Title}</h3>
  <div>
    <p>
      <span>🗓</span>
      <span>{movie.Year}</span>
    </p>
  </div>
</li>
}

function MovieDetails({selectedId,onClose,onAddlist,watched}){
const [details,setDetails] = useState({});
const [isloading,setIsloading] = useState(false);
const [userRating,setUserRating]  = useState([]);

const isWatched = watched.map((details)=>details.imdbID).includes(selectedId);

const watchedUserRating = watched.find(movie=>movie.imdbID===selectedId)?.userRating;

  const {Title:title,
    Year:year,
    Poster:poster,
    Runtime:runtime,
    imdbRating,
    Plot:plot,
    Released:released,
    Actors:actors,
    Directors:director,
    Genre:genre
  } = details;
  
  function handleAdd(){
    const newWatchedMovie = {
      imdbID: selectedId,
      title,
      year,
      poster,
      imdbRating:Number(imdbRating),
      runtime: Number(runtime.split(" ").at(0)),
      userRating
    }
    onAddlist(newWatchedMovie);
    onClose();
  }

  useEffect(function(){
    function callback(e){
       if(e.code === "Escape"){
        onClose();
        // console.log("Closing")
       }
    }
    document.addEventListener("keydown",callback);

    return function(){
      document.removeEventListener("keydown",callback);
    };

  },[onClose]);

  useEffect(function(){
    
    async function getMovieDetails(){
      setIsloading(true);
      const res= await fetch(`http://www.omdbapi.com/?apikey=${KEY}&i=${selectedId}`);
      const  data = await res.json();
      setDetails(data);
      setIsloading(false);
    }
    getMovieDetails();
    
  },[selectedId]);

  useEffect(
    function(){
      if(!title) return;
    document.title = `movie: ${title}`;
    return function(){
      document.title = "use Popcorn"
      // console.log(`it's use for movie ${title}`)
    }
  },[title]);
  
  return <div className="details">
    {isloading?<Loading/>:
    <>
    <header>
    <button className="btn-back" onClick={onClose}>
      &larr;
    </button>
    <img src={poster} alt={`Poster of ${details} movie`}/>
    <div className="details-overview">
      <h2>
        {title}
      </h2>
      <p>
        {released} &bull; {runtime}
      </p>
      <p>{genre}</p>  
      <p>
        <span>⭐</span>
        {imdbRating} IMDB rating
      </p>
    </div>
    </header>
    <section>
      <div className="rating">
        {!isWatched?
        <>
        <StarRating maxRating={10} size={24} onSetRating={setUserRating} defaultRating={0}/>
       {userRating>0 && (<button className="btn-add" onClick={handleAdd}>+Add to list</button>)}
       </>:
       <p>
        You are alreay give Rating {watchedUserRating} <span>⭐</span>
       </p>}
      </div>
      <p>
        <em>{plot}</em>
      </p>
      <p>Starring {actors}</p>
      <p>Director by {director}</p>
    </section>
    {selectedId}
    </>}
  </div>
}

// function WatchedBox({children}){
//   const [isOpen2, setIsOpen2] = useState(true);
  
  

//   return<div className="box">
//   <button
//     className="btn-toggle"
//     onClick={() => setIsOpen2((open) => !open)}
//   >
//     {isOpen2 ? "–" : "+"}
//   </button>
//   {isOpen2 && (children
    
//   )}
// </div>
// }

function WatchedSummary({watched}){

  const avgImdbRating = average(watched.map((movie) => movie.imdbRating));
  const avgUserRating = average(watched.map((movie) => movie.userRating));
  const avgRuntime = average(watched.map((movie) => movie.runtime));
  return <div className="summary">
  <h2>Movies you watched</h2>
  <div>
    <p>
      <span>#️⃣</span>
      <span>{watched.length} movies</span>
    </p>
    <p>
      <span>⭐️</span>
      <span>{avgImdbRating.toFixed(1)}</span>
    </p>
    <p>
      <span>🌟</span>
      <span>{avgUserRating.toFixed(1)}</span>
    </p>
    <p>
      <span>⏳</span>
      <span>{avgRuntime.toFixed(0)} min</span>
    </p>
  </div>
</div>
}

function WatchedMoviesList({watched,onDelWtch}){
  return <ul className="list">
  {watched.map((movie) => (
    <WatchedMovie movie={movie} key={movie.imdbID}  onDelWtch={onDelWtch}/>
  ))}
</ul>
}

function WatchedMovie({movie,onDelWtch}){
  return <li key={movie.imdbID}>
  <img src={movie.poster} alt={`${movie.title} poster`} />
  <h3>{movie.title}</h3>
  <div>
    <p>
      <span>⭐️</span>
      <span>{movie.imdbRating}</span>
    </p>
    <p>
      <span>🌟</span>
      <span>{movie.userRating}</span>
    </p>
    <p>
      <span>⏳</span>
      <span>{movie.runtime} min</span>
    </p>
    <button className="btn-delete" onClick={()=>onDelWtch(movie.imdbID)}>X</button>
  </div>
</li>
 }