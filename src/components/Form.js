import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { Col, Row } from "react-bootstrap";
import { Link } from "react-router-dom";

const Form = () => {
  const { t } = useTranslation();
  const formId = process.env.REACT_APP_FORM_ID;
  const formSparkUrl = `https://submit-form.com/${formId}`;

  const initialFormState = {
    email: "",
    firstName: "",
    lastName: "",
    telephone: "",
    message: "",
  };

  const [formState, setFormState] = useState(initialFormState);
  const [submitting, setSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState("");
  // Consentimento RGPD: comeca sempre desmarcado
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  // Honeypot (como no Portas do Tejo): campo escondido que so' um robo preenche;
  // nome invulgar para o preenchimento automatico do browser nao lhe tocar
  const [website, setWebsite] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const submitForm = async (event) => {
    event.preventDefault();
    if (!consent) {
      setConsentError(true);
      return;
    }
    if (website.trim()) {
      // robo: finge que enviou e nao manda nada
      setFormStatus("success");
      setFormState(initialFormState);
      return;
    }
    setSubmitting(true);
    setFormStatus("");
    await postSubmission();
    setSubmitting(false);
  };

  const postSubmission = async () => {
    const payload = {
      ...formState,
      consentimento: "sim",
      consentimento_data: new Date().toLocaleString("pt-PT", {
        timeZone: "Europe/Lisbon",
      }),
    };

    try {
      await axios.post(formSparkUrl, payload);
      setFormStatus("success");
      setFormState(initialFormState);
      setConsent(false);
    } catch (error) {
      console.log(error);
      setFormStatus("error");
    }
  };

  return (
    <div>
      {!!formStatus ? (
        <div className="mt-3">
          <p className={formStatus === "success" ? "success" : "error"}>
            {formStatus === "success"
              ? t("form.sent.success")
              : t("form.sent.failed")}
          </p>
        </div>
      ) : (
        <form onSubmit={submitForm}>
          <div
            aria-hidden="true"
            style={{ position: "absolute", left: "-10000px", width: "1px", height: "1px", overflow: "hidden" }}
          >
            <label htmlFor="hp_nao_preencher">Deixar em branco</label>
            <input
              type="text"
              id="hp_nao_preencher"
              name="hp_nao_preencher"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>
          <Row>
            <Col lg={6}>
              <input
                type="text"
                id="firstName"
                name="firstName"
                placeholder={`${t("form.first_name")} *`}
                required
                value={formState.firstName}
                onChange={handleChange}
                className="mb-4"
              />
            </Col>
            <Col lg={6}>
              <input
                type="text"
                id="lastName"
                name="lastName"
                placeholder={`${t("form.last_name")} *`}
                required
                value={formState.lastName}
                onChange={handleChange}
                className="mb-4"
              />
            </Col>
          </Row>{" "}
          <Row>
            <Col lg={6}>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="Email *"
                required
                value={formState.email}
                onChange={handleChange}
                className="mb-4"
              />
            </Col>
            <Col lg={6}>
              <input
                type="tel"
                id="telephone"
                name="telephone"
                placeholder={t("form.phone")}
                value={formState.telephone}
                onChange={handleChange}
                className="mb-4"
                pattern="[0-9+]*"
                onKeyDown={(e) => {
                  if (
                    !/[0-9+]|Backspace|Tab|Enter|Delete|ArrowLeft|ArrowRight/.test(
                      e.key,
                    )
                  ) {
                    e.preventDefault();
                  }
                }}
              />
            </Col>
          </Row>
          <Row>
            <Col>
              <textarea
                id="message"
                name="message"
                placeholder={t("form.message")}
                value={formState.message}
                onChange={handleChange}
                className="mb-4"
              ></textarea>{" "}
            </Col>
          </Row>
          <Row>
            <Col lg={6} className="mb-4 mb-lg-0">
              <label className="consent" htmlFor="consent">
                <input
                  type="checkbox"
                  id="consent"
                  name="consent"
                  required
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (e.target.checked) setConsentError(false);
                  }}
                  onInvalid={() => setConsentError(true)}
                />
                <span>
                  {t("form.consent_before")}
                  <Link to="/politica-de-privacidade">
                    {t("form.consent_link")}
                  </Link>
                  {t("form.consent_after")}
                </span>
              </label>
              {consentError && (
                <p className="error mt-2 mb-0">{t("form.consent_error")}</p>
              )}
            </Col>

            <Col lg={6} className="text-end">
              <button
                disabled={submitting}
                type="submit"
                className="button button-primary"
              >
                {submitting ? "..." : t("common.submit")}
              </button>
            </Col>
          </Row>
        </form>
      )}
    </div>
  );
};

export default Form;
