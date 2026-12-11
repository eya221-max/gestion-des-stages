import logo from './logo.svg';
import './App.css';
import { BrowserRouter, Route , Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import Home from './pages/Home';
import Connexion from './pages/connexion';
import MentorLayout from './pages/mentor/mentorLayout';
import Layout from './pages/administrateur/layout';
import Dashboard from './pages/serviceRH/dashbord';
import Candidatures from './pages/serviceRH/candidatures';
import Convention from './pages/serviceRH/convention';
import Stages from './pages/serviceRH/stages';
import MentorStagiaires from './pages/mentor/mentorStagiaires'
import FormulaireProjet from './pages/mentor/formulaireProjet'
import MentorProjets from './pages/mentor/mentorProjets';
import DashbordCandidat from './pages/Condidat/dashbordCandidat';
function App() {  
  return (
    <div className="App">
      <ToastContainer position='top-right' autoClose={3000}/>
      <BrowserRouter>
      <Routes>   
        <Route path='/' element={<Home/>}/>
        <Route path='/connexion' element={<Connexion/>}/>
        <Route path='/administrateur' element={<Layout/>} /> 

        <Route path='/serviceRH' element={<Dashboard/>}>
               <Route path='candidatures' element={<Candidatures />} />
               <Route path='convention' element={<Convention />} />
               <Route path='stages' element={<Stages />} />
        </Route>
        
        <Route path='/mentor' element={<MentorLayout/>}>
               <Route path='stagiaires' element={<MentorStagiaires/>} />
               <Route path='projets' element={<MentorProjets/>} />
               <Route path='formulaireProjet' element={<FormulaireProjet/>} />
        </Route>


        <Route path='/Candidat' element={<DashbordCandidat />} />

      </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
