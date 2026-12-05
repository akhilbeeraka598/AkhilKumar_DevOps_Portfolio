import "./styles/Career.css";

const Career = () => {
  return (
    <div className="career-section section-container">
      <div className="career-container">
        <h2>
          My career <span>&</span>
          <br /> experience
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>B.Sc. Computers</h4>
                <h5>Vignan Degree &amp; PG College, Guntur</h5>
              </div>
              <h3>2022–25</h3>
            </div>
            <p>
              Completed B.Sc. Computers at Vignan Degree &amp; PG College,
              Guntur, building core foundations in computing, Linux, scripting,
              and software systems.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>AWS Certifications</h4>
                <h5>Solutions Architect – Associate &amp; Cloud Practitioner</h5>
              </div>
              <h3>PLANNED</h3>
            </div>
            <p>
              AWS Certified Solutions Architect – Associate and AWS Certified
              Cloud Practitioner (planned; not yet completed).
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>DevOps Engineer</h4>
                <h5>DigiStack · Client: Rodan and Fields</h5>
              </div>
              <h3>NOW</h3>
            </div>
            <p>
              Dec 2025 – Present · Multi-Tier EKS Microservices Platform with
              DevOps &amp; DevSecOps GitOps Delivery. Provisioned multi-AZ AWS
              &amp; EKS infrastructure with modular Terraform, automated GitHub
              Actions OIDC &amp; security checks, Argo CD/Rollouts GitOps, and
              ADOT/OpenTelemetry observability.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Career;
