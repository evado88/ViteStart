import { useState, useEffect, useRef } from "react";
import { Titlebar } from "../../components/titlebar";
import { Card } from "../../components/card";
import { Row } from "../../components/row";
import { Col } from "../../components/column";
import SelectBox from "devextreme-react/select-box";
import { Validator, RequiredRule } from "devextreme-react/validator";
import Button from "devextreme-react/button";
import ValidationSummary from "devextreme-react/validation-summary";
import { LoadPanel } from "devextreme-react/load-panel";
import { LoadIndicator } from "devextreme-react/load-indicator";
import { useAuth } from "../../context/AuthContext";
import PageConfig from "../../classes/page-config";
import Assist from "../../classes/assist";
import { useNavigate } from "react-router-dom";
import { confirm } from "devextreme/ui/dialog";

const GuarantorRequest = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [members, setMembers] = useState<any[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const hasRun = useRef(false);

  const pageConfig = new PageConfig("Request Guarantor", "", "", "Guarantor", "", [
    Assist.ROLE_MEMBER,
  ]);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    if (!Assist.checkPageAuditPermission(pageConfig, user)) {
      Assist.redirectUnauthorized(navigate);
      return;
    }

    //load fellow members to choose from
    setLoading(true);
    Assist.loadData("Members", "members/directory")
      .then((data: any) => {
        setMembers(data);
        setLoading(false);
        setError(false);
      })
      .catch((message) => {
        setLoading(false);
        setError(true);
        Assist.showMessage(message, "error");
      });
  }, []);

  const onFormSubmit = (e: any) => {
    e.preventDefault();

    const result = confirm(
      `Are you sure you want to ask this member to be your ${pageConfig.Single}?`,
      "Confirm request",
    );
    result.then((dialogResult) => {
      if (dialogResult) {
        requestGuarantor();
      }
    });
  };

  const requestGuarantor = () => {
    setSaving(true);
    Assist.postPutData(
      pageConfig.Title,
      "guarantors/request",
      { guarantor_user_id: chosen },
      0,
    )
      .then(() => {
        setSaving(false);
        Assist.showMessage(
          "Your request has been sent. Your guarantor has been emailed to approve it.",
          "success",
        );
        navigate(`/my/guarantors/list`);
      })
      .catch((message) => {
        setSaving(false);
        Assist.showMessage(message, "error");
      });
  };

  return (
    <div id="pageRoot" className="page-content">
      <LoadPanel
        shadingColor="rgba(0,0,0,0.4)"
        position={{ of: "#pageRoot" }}
        visible={loading}
        showIndicator={true}
        shading={true}
        showPane={true}
        hideOnOutsideClick={false}
      />
      <Titlebar
        title={`${pageConfig.Title}`}
        section={"Configuration"}
        icon={"gear"}
        url="#"
      ></Titlebar>

      <form id="formMain" onSubmit={onFormSubmit}>
        <Row>
          <Col sz={12} sm={12} lg={7}>
            <Card title="Properties" showHeader={true}>
              <div className="form">
                <div className="dx-fieldset">
                  <div className="dx-fieldset-header">Details</div>
                  <p className="text-muted">
                    Choose a fellow member to be your guarantor. They will be
                    emailed and asked to approve your request.
                  </p>
                  <div className="dx-field">
                    <div className="dx-field-label">Guarantor</div>
                    <SelectBox
                      className="dx-field-value"
                      dataSource={members}
                      valueExpr="user_id"
                      displayExpr="name"
                      searchEnabled={true}
                      placeholder="Search for a member..."
                      value={chosen}
                      onValueChange={(value) => setChosen(value)}
                      disabled={error}
                    >
                      <Validator>
                        <RequiredRule message="Please choose a member" />
                      </Validator>
                    </SelectBox>
                  </div>
                </div>
                <div className="dx-field">
                  <div className="dx-field-label">
                    <ValidationSummary id="summaryMain" />
                  </div>
                </div>
                <div className="dx-field">
                  <div className="dx-field-label"></div>
                  <Button
                    width="100%"
                    type={saving ? "normal" : "success"}
                    disabled={loading || error || saving}
                    useSubmitBehavior={true}
                  >
                    <LoadIndicator
                      className="button-indicator"
                      visible={saving}
                    />
                    <span className="dx-button-text">Send Request</span>
                  </Button>
                </div>
              </div>
            </Card>
          </Col>
        </Row>
      </form>
    </div>
  );
};

export default GuarantorRequest;
