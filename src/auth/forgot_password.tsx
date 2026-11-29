import React, { useState } from "react";
import { TextBox } from "devextreme-react/text-box";
import Button from "devextreme-react/button";
import { Validator, RequiredRule } from "devextreme-react/validator";
import ValidationSummary from "devextreme-react/validation-summary";
import { LoadIndicator } from "devextreme-react/load-indicator";
import { useNavigate, Link } from "react-router-dom";
import Assist from "../classes/assist";

// A public page: a member asks for a one-time link to set a new password
// (also how they get a fresh onboarding link if theirs expired). The response
// is deliberately the same whether or not the email has an account.
const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    Assist.postPutData(
      "Request Password Link",
      "auth/request-password-reset",
      { email: email },
      0,
    )
      .then(() => {
        setSaving(false);
        setDone(true);
      })
      .catch((message) => {
        setSaving(false);
        Assist.showMessage(message, "error");
      });
  };

  return (
    <div id="pageRoot" className="auth-page">
      {/* brand panel */}
      <aside className="auth-brand">
        <div className="auth-brand-top">
          <div className="auth-logo">
            <span className="material-icons">people</span>
          </div>
          <div>
            <div className="auth-brand-name">OSAWE</div>
            <div className="auth-brand-sub">Village Bank</div>
          </div>
        </div>
        <div className="auth-brand-body">
          <h1>Forgotten your password?</h1>
          <p className="auth-lead">
            Enter your email and we will send you a secure link to set a new
            password. The link is valid for 24 hours.
          </p>
        </div>
        <div className="auth-brand-foot">
          © {new Date().getFullYear()} OSAWE Cooperative (OSACCO)
        </div>
      </aside>

      {/* form panel */}
      <main className="auth-main">
        <div className="auth-card">
          {done ? (
            <>
              <h2 className="auth-title">Check your email</h2>
              <p className="auth-lead">
                If that email address has an account, we have sent a link to set
                a new password. It is valid for 24 hours.
              </p>
              <p className="auth-help">
                <Link to="/login">Back to sign in</Link>
              </p>
            </>
          ) : (
            <form id="forgot-password-form" onSubmit={onFormSubmit} noValidate>
              <h2 className="auth-title">Reset your password</h2>
              <p className="auth-lead">
                Enter the email address registered with the village bank.
              </p>

              <label className="auth-label" htmlFor="auth-email">
                Email address
              </label>
              <TextBox
                className="auth-input"
                stylingMode="outlined"
                mode="email"
                inputAttr={{
                  id: "auth-email",
                  autocomplete: "username",
                  "aria-label": "Email address",
                }}
                placeholder="name@example.com"
                disabled={saving}
                value={email}
                onValueChange={(text) => setEmail(text.trim())}
              >
                <Validator>
                  <RequiredRule message="Please enter your email address" />
                </Validator>
              </TextBox>

              <ValidationSummary id="summary" className="auth-summary" />

              <Button
                className="auth-submit"
                width="100%"
                type="default"
                disabled={saving}
                useSubmitBehavior={true}
              >
                <LoadIndicator className="button-indicator" visible={saving} />
                <span className="dx-button-text">
                  {saving ? "Sending..." : "Send me a link"}
                </span>
              </Button>

              <p className="auth-help">
                Remembered it? <Link to="/login">Back to sign in</Link>
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};

export default ForgotPassword;
