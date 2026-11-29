import React, { useState } from "react";
import { TextBox, Button as TextBoxButton } from "devextreme-react/text-box";
import Button from "devextreme-react/button";
import {
  Validator,
  RequiredRule,
  CustomRule,
  StringLengthRule,
} from "devextreme-react/validator";
import ValidationSummary from "devextreme-react/validation-summary";
import { LoadIndicator } from "devextreme-react/load-indicator";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import Assist from "../classes/assist";

// A public page reached from the one-time link in the invite / reset email:
// it lets a member choose a password without logging in (no old password).
const SetPassword = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    Assist.postPutData(
      "Set Password",
      "auth/set-password",
      { token: token, new_password: password },
      0,
    )
      .then(() => {
        setSaving(false);
        setDone(true);
        Assist.showMessage(
          "Your password has been set. Please sign in with your new password.",
          "success",
        );
        setTimeout(() => navigate("/login"), 1500);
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
          <h1>Set your password to get started.</h1>
          <p className="auth-lead">
            Choose a password only you know. After this you will sign in with
            your email and a one-time code sent to you.
          </p>
        </div>
        <div className="auth-brand-foot">
          © {new Date().getFullYear()} OSAWE Cooperative (OSACCO)
        </div>
      </aside>

      {/* set-password panel */}
      <main className="auth-main">
        <div className="auth-card">
          {!token ? (
            <>
              <h2 className="auth-title">Link not valid</h2>
              <p className="auth-lead">
                This page needs the secure link from your email. Please open the
                most recent email, or request a new link.
              </p>
              <p className="auth-help">
                <Link to="/forgot-password">Request a new link</Link>
              </p>
            </>
          ) : done ? (
            <>
              <h2 className="auth-title">Password set</h2>
              <p className="auth-lead">
                Taking you to the sign-in page…
              </p>
              <p className="auth-help">
                <Link to="/login">Go to sign in</Link>
              </p>
            </>
          ) : (
            <form id="set-password-form" onSubmit={onFormSubmit} noValidate>
              <h2 className="auth-title">Choose your password</h2>
              <p className="auth-lead">
                Pick a password of at least 8 characters. Keep it private — the
                secretariat does not need to know it.
              </p>

              <label className="auth-label" htmlFor="auth-new-password">
                New password
              </label>
              <TextBox
                className="auth-input"
                stylingMode="outlined"
                mode={showPassword ? "text" : "password"}
                inputAttr={{
                  id: "auth-new-password",
                  autocomplete: "new-password",
                  "aria-label": "New password",
                }}
                placeholder="New password"
                disabled={saving}
                value={password}
                onValueChange={(text) => setPassword(text)}
              >
                <TextBoxButton
                  name="toggle"
                  location="after"
                  options={{
                    icon: showPassword ? "eyeclose" : "eyeopen",
                    stylingMode: "text",
                    hint: showPassword ? "Hide password" : "Show password",
                    onClick: () => setShowPassword(!showPassword),
                  }}
                />
                <Validator>
                  <RequiredRule message="Please choose a password" />
                  <StringLengthRule
                    min={8}
                    message="The password must be at least 8 characters"
                  />
                </Validator>
              </TextBox>

              <label className="auth-label" htmlFor="auth-confirm-password">
                Confirm password
              </label>
              <TextBox
                className="auth-input"
                stylingMode="outlined"
                mode={showPassword ? "text" : "password"}
                inputAttr={{
                  id: "auth-confirm-password",
                  autocomplete: "new-password",
                  "aria-label": "Confirm password",
                }}
                placeholder="Re-enter password"
                disabled={saving}
                value={confirm}
                onValueChange={(text) => setConfirm(text)}
              >
                <Validator>
                  <RequiredRule message="Please re-enter your password" />
                  <CustomRule
                    validationCallback={(e) => String(e.value) === password}
                    message="The two passwords do not match"
                  />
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
                  {saving ? "Setting password..." : "Set password"}
                </span>
              </Button>

              <p className="auth-help">
                Already have a password? <Link to="/login">Sign in</Link>
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};

export default SetPassword;
