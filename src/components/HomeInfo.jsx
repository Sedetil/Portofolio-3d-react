import React from 'react'
import { Link } from 'react-router-dom';
import { arrow } from '../assets/icons'

const InfoLink = ({ link, btnText }) => (
    <Link to={link} className="neo-brutalism-white neo-btn">
      {btnText}
      <img src={arrow} alt="" className="w-4 h-4 object-contain" />
    </Link>
)

const InfoBox = ({ text, link, btnText }) => (
    <div className="info-box">
      <p className="font-medium sm:text-xl text-center">{text}</p>
      <InfoLink link={link} btnText={btnText} />
    </div>
)

const renderContent = {
    1: (
       <div className="neo-brutalism-blue pt-4 pb-10 px-8 text-white mx-5">
         <h1 className="sm:text-xl sm:leading-snug text-center">Hi, I am <span className="font-semibold">Alwan</span>👋
         <br/>
         A software developer and student at Politeknik Negeri Lampung
         </h1>
         <InfoLink link="/projects" btnText="View my projects" />
       </div>
    ),
    2: (
       <InfoBox 
         text="I learn by building web, mobile, and desktop apps"
         link="/about"
         btnText="Learn more"
       />
    ),
    3: (
        <InfoBox 
        text="From an optical shop inventory app to a game top-up store, see what I have built"
        link="/projects"
        btnText="View my projects"
      />
    ),
    4: (
        <InfoBox 
        text="Need a project done or looking for a developer? I'm just a few keystrokes away"
        link="/contact"
        btnText="Let's talk"
      />
    ),
}

const Homeinfo = ({ currentStage }) => {
  return renderContent[currentStage] || null;
}

export default Homeinfo