import {
  Mail,
  Phone,
  MapPin,
  Link,
} from "lucide-react";

const filled = (items) => items.filter((item) => Object.values(item).some((v) => v?.trim()));
const dates = ({ start, end }) => [start, end].filter(Boolean).join(" – ");

function ResumePreview({ resume, template }) {
  const experienceList = filled(resume.experience);
  const projectList = filled(resume.projects);
  const educationList = filled(resume.education);
  const skills = resume.skills.map((s) => s.trim()).filter(Boolean);

  return (
    <div className={`resume-wrapper ${template}`}>

      <div
        className="resume-paper"
        id="resume-preview"
      >

        {/* HEADER */}

        <header className="resume-header">

          <h1>
            {resume.personal.name}
          </h1>

          <h2>
            {resume.personal.title}
          </h2>

          {[
            [["email", Mail], ["phone", Phone], ["location", MapPin]],
            [["linkedin", Link], ["github", Link]],
          ].map((row, i) => (
            <div className="contact-info" key={i}>
              {row.map(([field, Icon]) =>
                resume.personal[field] && (
                  <span key={field}>
                    <Icon size={11} />
                    {resume.personal[field]}
                  </span>
                )
              )}
            </div>
          ))}

        </header>


        {/* SUMMARY */}

        {resume.summary.trim() && (
          <ResumeSection title="SUMMARY">
            <p>{resume.summary}</p>
          </ResumeSection>
        )}


        {/* EXPERIENCE */}

        {experienceList.length > 0 && (

          <ResumeSection title="EXPERIENCE">

            {experienceList.map(
              (experience, index) => (

                <div
                  className="resume-item"
                  key={index}
                >

                  <div className="item-header">

                    <div>

                      <h3>
                        {experience.position}
                      </h3>

                      <strong>
                        {experience.company}
                      </strong>

                    </div>

                    <span>
                      {dates(experience)}
                    </span>

                  </div>

                  <p>
                    {experience.description}
                  </p>

                </div>

              )
            )}

          </ResumeSection>

        )}


        {/* PROJECTS */}

        {projectList.length > 0 && (

          <ResumeSection title="PROJECTS">

            {projectList.map(
              (project, index) => (

                <div
                  className="resume-item"
                  key={index}
                >

                  <div className="item-header">

                    <h3>
                      {project.name}
                    </h3>

                    <span>
                      {project.link}
                    </span>

                  </div>

                  <p>
                    {project.description}
                  </p>

                  <div className="project-tech">
                    {project.technologies}
                  </div>

                </div>

              )
            )}

          </ResumeSection>

        )}


        {/* EDUCATION */}

        {educationList.length > 0 && (

          <ResumeSection title="EDUCATION">

            {educationList.map(
              (education, index) => (

                <div
                  className="resume-item"
                  key={index}
                >

                  <div className="item-header">

                    <div>

                      <h3>
                        {education.degree}
                      </h3>

                      <strong>
                        {education.institution}
                      </strong>

                    </div>

                    <span>
                      {dates(education)}
                    </span>

                  </div>

                  <p>
                    {education.grade}
                  </p>

                </div>

              )
            )}

          </ResumeSection>

        )}


        {/* SKILLS */}

        {skills.length > 0 && (
          <ResumeSection title="SKILLS">
            <div className="resume-skills">
              {skills.map((skill, index) => (
                <span key={index}>{skill}</span>
              ))}
            </div>
          </ResumeSection>
        )}

      </div>

    </div>
  );
}


function ResumeSection({ title, children }) {

  return (
    <section className="resume-section">

      <h2>
        {title}
      </h2>

      {children}

    </section>
  );
}


export default ResumePreview;