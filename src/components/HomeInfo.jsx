import { Link } from "react-router-dom";
import { arrow } from "../assets/icons";

const InfoLink = ({ link, btnText }) => (
  <Link to={link} className="neo-brutalism-white neo-btn">
    {btnText}
    <img src={arrow} alt="" className="w-4 h-4 object-contain" />
  </Link>
);

// Shows the introduction first, then the place where the car is parked
const HomeInfo = ({ place }) => {
  if (place) {
    return (
      <div className="info-box min-w-[280px] sm:min-w-[380px]">
        <p className="sm:text-xl text-center">
          <span className="font-semibold">{place.title}</span>
          <br />
          {place.text}
        </p>
        <InfoLink link={place.link} btnText={place.btnText} />
      </div>
    );
  }

  return (
    <div className="neo-brutalism-blue pt-4 pb-10 px-8 text-white mx-5">
      <h1 className="sm:text-xl sm:leading-snug text-center">
        Hi, I am <span className="font-semibold">Alwan</span>👋
        <br />
        A software developer and student at Politeknik Negeri Lampung
      </h1>
      <InfoLink link="/projects" btnText="View my projects" />
    </div>
  );
};

export default HomeInfo;
