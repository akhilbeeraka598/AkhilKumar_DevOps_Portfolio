import "./styles/About.css";

const About = () => {
  return (
    <div className="about-section" id="about">
      <div className="about-me">
        <h3 className="title">About Me</h3>
        <p className="para">
          DevOps Engineer with 1 year of experience across AWS cloud
          infrastructure, CI/CD automation, Terraform, Docker, Kubernetes (EKS),
          Helm, GitOps, and DevSecOps. Experienced in provisioning
          multi-environment infrastructure, automating application delivery,
          integrating security checks into CI pipelines, and configuring
          cloud-native observability.
        </p>
      </div>
    </div>
  );
};

export default About;
