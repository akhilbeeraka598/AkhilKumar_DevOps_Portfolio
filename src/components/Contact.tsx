import { MdArrowOutward, MdCopyright } from "react-icons/md";
import "./styles/Contact.css";

const Contact = () => {
  return (
    <div className="contact-section section-container" id="contact">
      <div className="contact-container">
        <h3>Contact</h3>
        <div className="contact-flex">
          <div className="contact-box">
            <h4>Email</h4>
            <p>
              <a href="mailto:akhilbeeraka598@gmail.com" data-cursor="disable">
                akhilbeeraka598@gmail.com
              </a>
            </p>
            <h4>Phone</h4>
            <p>
              <a href="tel:+916305995762" data-cursor="disable">
                +91 6305995762
              </a>
            </p>
          </div>
          <div className="contact-box">
            <h4>Social &amp; Profile</h4>
            <a
              href="https://www.linkedin.com/in/akhil-kumar-061559304"
              target="_blank"
              rel="noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              LinkedIn <MdArrowOutward />
            </a>
            <a
              href="mailto:akhilbeeraka598@gmail.com"
              data-cursor="disable"
              className="contact-social"
            >
              Email <MdArrowOutward />
            </a>
            <a
              href="tel:+916305995762"
              data-cursor="disable"
              className="contact-social"
            >
              Call <MdArrowOutward />
            </a>
          </div>
          <div className="contact-box">
            <h2>
              DevOps Portfolio of <br /> <span>Akhil Kumar Beeraka</span>
            </h2>
            <h5>
              <MdCopyright /> 2026
            </h5>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
