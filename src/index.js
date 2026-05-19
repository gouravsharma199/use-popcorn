import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
// import StarRating from './StarRating';


const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />

    {/* <StarRating maxRating={10} defaultRating={1}/>
    <StarRating 
    color='blue' 
    size={10} 
    maxRating={4} 
    msg={["bad","worst","ok ok","good"]}/> */}
    {/* <Test ></Test> */}
    
  </React.StrictMode>
);

// function  Test(){
//   const [movieRating,setMovieRating]= useState(0);
//   return <div>
//     <StarRating color="red" onMovieRating={setMovieRating} />
//     <p>This movie is rated is {movieRating}</p>
//   </div>
// }