import profile from "../assets/images/foto.webp";
import {
  VerticalTimeline,
  VerticalTimelineElement,
} from "react-vertical-timeline-component";
import "react-vertical-timeline-component/style.min.css";

import { skillGroups, experiences } from "../constants";
import CTA from "../components/CTA";
import SocialLinks from "../components/SocialLinks";

const About = () => {
  return (
    <section className="max-container">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-10">
        <div className="flex-1">
          <h1 className="head-text">
            Hello, I'm{" "}
            <span className="blue-gradient_text font-semibold drop-shadow">
              Alwan
            </span>
          </h1>
          <img
            src={profile}
            alt="Alwan"
            className="block md:hidden mx-auto w-36 h-36 sm:w-44 sm:h-44 rounded-full object-cover ring-4 ring-blue-500 shadow-lg my-4"
          />
          <div className="mt-5 flex flex-col gap-3 text-slate-500">
            <p>
              I build web, mobile, and desktop apps with React, Laravel, and
              Flutter. My work includes an inventory app used by an optical shop
              and a company website built with a team for PT Fortis Fortuna
              Adiyat. I&apos;m currently studying at Politeknik Negeri Lampung.
            </p>
            <SocialLinks />
          </div>
        </div>
        <img
          src={profile}
          alt="Alwan"
          className="hidden md:block w-24 h-24 md:w-36 md:h-36 rounded-full object-cover ring-4 ring-blue-500 shadow-lg mt-4 md:mt-0"
        />
      </div>

      <div className="py-10 flex flex-col">
        <h3 className="subhead-text">My Skills</h3>

        <div className="mt-8 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {skillGroups.map((group) => (
            <div key={group.title}>
              <h4 className="font-poppins font-semibold text-lg">
                {group.title}
              </h4>
              <ul className="mt-6 grid grid-cols-4 gap-x-4 gap-y-6">
                {group.skills.map((skill) => (
                  <li key={skill.name} className="flex flex-col items-center">
                    <div className="block-container w-14 h-14">
                      <div className="btn-back rounded-xl" />
                      <div className="btn-front rounded-xl flex justify-center items-center">
                        <img
                          src={skill.imageUrl}
                          alt=""
                          className="w-1/2 h-1/2 object-contain"
                        />
                      </div>
                    </div>
                    <span className="mt-3 text-center text-xs sm:text-sm text-slate-600">
                      {skill.name}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="py-16">
        <h3 className="subhead-text">Education</h3>
        <div className="mt-12 flex">
          <VerticalTimeline>
            {experiences.map((experience, index) => (
              <VerticalTimelineElement
                key={`experience-${index}`}
                date={experience.date}
                icon={
                  <div className="flex justify-center items-center w-full h-full">
                    <img
                      src={experience.icon}
                      alt={experience.company_name}
                      className="w-[60%] h-[60%] object-contain"
                    />
                  </div>
                }
                iconStyle={{ background: experience.iconBg }}
                contentStyle={{
                  borderBottom: "8px solid",
                  borderBottomColor: experience.iconBg,
                  boxShadow: "none",
                }}
              >
                <div>
                  <h3 className="text-black text-xl font-poppins font-semibold">
                    {experience.title}
                  </h3>
                  <p
                    className="text-black-500 font-medium font-base"
                    style={{ margin: 0 }}
                  >
                    {experience.company_name}
                  </p>
                </div>

                <ul className="my-5 list-disc ml-5 space-y-2">
                  {experience.points.map((point, pointIndex) => (
                    <li
                      key={`experience-point-${pointIndex}`}
                      className="text-black-500/50 font-normal pl-1 text-sm"
                    >
                      {point}
                    </li>
                  ))}
                </ul>
              </VerticalTimelineElement>
            ))}
          </VerticalTimeline>
        </div>
      </div>

      <hr className="border-slate-200" />

      <CTA />
    </section>
  );
};

export default About;
