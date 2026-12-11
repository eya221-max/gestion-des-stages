import React from 'react';
import NavBar from '../components/NavBar';
import Menu from '../components/Menu';
import Service from '../components/Service';
import Projets from '../components/projets';  
import Contact from '../components/Contact';
import './Home.css';

const Home = () => {
  return (
    <div className="home-page theme-dark">
      <NavBar/>
      <Menu/>
      <Service/>
      <Projets/>
      <Contact/>
    </div>
  );
};

export default Home;