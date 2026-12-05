import "./styles/Work.css";
import WorkImage from "./WorkImage";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const projects = [
  {
    title: "Multi-Env AWS & EKS",
    category: "Rodan and Fields · DigiStack",
    tools:
      "Modular Terraform, Multi-AZ VPC, Public & Private Subnets, EC2, S3 Remote State, Amazon EKS (Dev, QA, Prod)",
  },
  {
    title: "K8s Traffic & Storage",
    category: "Networking & Persistence",
    tools:
      "AWS ALB & NLB, Kubernetes Gateway API, ExternalDNS, Amazon Route 53, Amazon EBS CSI Driver",
  },
  {
    title: "Identity & Secrets",
    category: "IAM & Kubernetes RBAC",
    tools:
      "GitHub Actions OIDC, AWS IAM Roles, EKS Access Config, Kubernetes RBAC, AWS Secrets Manager, Secrets Store CSI",
  },
  {
    title: "DevSecOps CI Pipeline",
    category: "Java (Maven) & Python",
    tools:
      "GitHub Actions, Jenkins, Gitleaks, TFLint, Checkov, SonarQube, Trivy, CycloneDX SBOM, Multi-stage Docker",
  },
  {
    title: "GitOps & Progressive Delivery",
    category: "Argo CD & Argo Rollouts",
    tools:
      "Argo CD, Helm, Argo Rollouts, Canary & Blue-Green Deployments, Prometheus Health Analysis",
  },
  {
    title: "Cloud-Native Observability",
    category: "ADOT & OpenTelemetry",
    tools:
      "AWS ADOT (Deployment & DaemonSet), OpenTelemetry, AWS X-Ray Traces, CloudWatch Logs, Amazon Managed Prometheus & Grafana",
  },
];

const Work = () => {
  useGSAP(() => {
  let translateX: number = 0;

  function setTranslateX() {
    const box = document.getElementsByClassName("work-box");
    const rectLeft = document
      .querySelector(".work-container")!
      .getBoundingClientRect().left;
    const rect = box[0].getBoundingClientRect();
    const parentWidth = box[0].parentElement!.getBoundingClientRect().width;
    let padding: number =
      parseInt(window.getComputedStyle(box[0]).padding) / 2;
    translateX = rect.width * box.length - (rectLeft + parentWidth) + padding;
  }

  setTranslateX();

  let timeline = gsap.timeline({
    scrollTrigger: {
      trigger: ".work-section",
      start: "top top",
      end: `+=${translateX}`, // Use actual scroll width
      scrub: true,
      pin: true,
      pinType: "transform",
      invalidateOnRefresh: true,
      id: "work",
    },
  });

  timeline.to(".work-flex", {
    x: -translateX,
    ease: "none",
  });

  // Clean up (optional, good practice)
  return () => {
    timeline.kill();
    ScrollTrigger.getById("work")?.kill();
  };
}, []);
  return (
    <div className="work-section" id="work">
      <div className="work-container section-container">
        <h2>
          My <span>Work</span>
        </h2>
        <div className="work-flex">
          {projects.map((project, index) => (
            <div className="work-box" key={project.title}>
              <div className="work-info">
                <div className="work-title">
                  <h3>0{index + 1}</h3>

                  <div>
                    <h4>{project.title}</h4>
                    <p>{project.category}</p>
                  </div>
                </div>
                <h4>Tools and features</h4>
                <p>{project.tools}</p>
              </div>
              <WorkImage image="/images/placeholder.webp" alt={project.title} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Work;
