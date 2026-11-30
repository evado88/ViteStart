import React, { useState, useEffect, useRef } from "react";
import { Titlebar } from "../../components/titlebar";
import { Card } from "../../components/card";
import { Row } from "../../components/row";
import { Col } from "../../components/column";
import {
  Validator,
  RequiredRule,
  CustomRule,
} from "devextreme-react/validator";
import TextArea from "devextreme-react/text-area";
import { NumberBox } from "devextreme-react/number-box";
import Button from "devextreme-react/button";
import ValidationSummary from "devextreme-react/validation-summary";
import { LoadPanel } from "devextreme-react/load-panel";
import { useAuth } from "../../context/AuthContext";
import PageConfig from "../../classes/page-config";
import Assist from "../../classes/assist";
import { LoadIndicator } from "devextreme-react/load-indicator";
import { useNavigate, useParams } from "react-router-dom";
import DataGrid, {
  Column,
  Pager,
  Paging,
  Summary,
  GroupItem,
  TotalItem,
} from "devextreme-react/data-grid";
import { MemberHeader } from "../../components/memberHeader";
import { confirm } from "devextreme/ui/dialog";
import SelectBox from "devextreme-react/select-box";
import AppInfo from "../../classes/app-info";
import { PostingPrerequisites } from "../../components/postingPrerequisites";
const PostMonthly = () => {
  //user
  const { user } = useAuth();
  const navigate = useNavigate();
  const { eId } = useParams(); // Destructure the parameter directly

  //posting
  //for dev
  //const [postingDate, setPostingDate] = useState("2025-05-18");
  const [postingDate, setPostingDate] = useState(() => {
    const today = new Date();
    const mysqlDate = today.toISOString().split("T")[0]; // "YYYY-MM-DD"
    return mysqlDate;
    //return "2025-05-18";
  });

  const [postingDateText, setPostingDateText] = useState(() => {
    const friendly = Assist.getPostingPeriodText("2025-05-18");
    return friendly;
  });

  const [postingSavings, setPostingSavings] = useState<number | null>(null);
  const [postingShares, setPostingShares] = useState<number | null>(null);
  const [postingSocial, setPostingSocial] = useState<number | null>(null);
  const [postingPenalty, setPostingPenalty] = useState<number | null>(0);
  //overpayment credit, deducted from what the member pays
  const [creditAvailable, setCreditAvailable] = useState<number>(0);

  const [postingPayMethodData, setPostingPayMethodData] = useState<
    any[] | null
  >([]);

  const [postingPayMethod, setPostingPayMethod] = useState<string | null>(null);

  const [postingGuarantorData, setPostingGuarantorData] = useState<
    any[] | null
  >([]);

  const [postingGuarantor, setPostingGuarantor] = useState<string | null>(null);

  const [postingMember, setPostingMember] = useState<any | null>(null);
  const [postingAttendanceType, setPostingAttendanceType] = useState<
    string | null
  >(null);
  //interest payment - minimum 10% if not yet paid on loan
  const [postingLoanInterestPayment, setPostingLoanInterestPayment] = useState<
    number | null
  >(0);

  //loan payment - usual payment every month or 10% first month
  const [minPostingLoanMonthPayment, setMinPostingLoanMonthPayment] =
    useState(0);

  const [postingLoanMonthPayment, setPostingLoanMonthPayment] = useState<
    number | null
  >(0);

  //new loan loan application
  const [postingLoanApplication, setPostingLoanApplication] = useState<
    number | null
  >(0);

  //additiona
  const [postingComments, setPostingComments] = useState("No comments");

  //service
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);

  //configuration
  //posting
  const [latePostingStartDate, setLatePostingStartDate] = useState<
    string | null
  >(null);
  const [latePostingStartDay, setLatePostingStartDay] = useState(1);

  const [savingsMultiple, setSavingsMultiple] = useState<number | null>(null);
  const [sharesMultiple, setSharesMultiple] = useState<number | null>(null);
  const [socialMin, setSocialMin] = useState<number | null>(null);
  const [approvalLevels, setApprovalLevels] = useState<number | null>(null);

  //interest payment - minimum 10% if not yet paid on loan
  const [loanInterestPercent, setLoanInterestPercent] = useState<number | null>(
    null,
  );


  //new loan loan application
  const [loanSavingsRatio, setLoanSavingsRatio] = useState<number | null>(null);
  const [loanApplyLimit, setLoanApplyLimit] = useState<number | null>(null);

  //additional
  const [latePostingFee, setLatePostingFee] = useState<number | null>(null);
  const [missedMeetingFee, setMissedMeetingFee] = useState<number | null>(null);
  const [lateMeetingFee, setLateMeetingFee] = useState<number | null>(null);

  const [currentLoan, setCurrentLoan] = useState<any | null>(null);
  //the server's view of the open loan: interest due, schedule and arrears
  const [loanSchedule, setLoanSchedule] = useState<any | null>(null);
  const [loanPayments, setLoanPayments] = useState<number>(0);
  const [loanBalance, setLoanBalance] = useState<number>(0);
  const [allowLoanAmountChange, setAllowLoanAmountChange] =
    useState<boolean>(true);

  const [loanData, setLoanData] = useState<any[] | null>([]);
  const [penaltyData, setPenaltyData] = useState<any[] | null>([]);
  const [totalSavingsAmount, setTotalSavingsAmount] = useState<number | null>(
    0,
  );

  const [summryData, setSummaryData] = useState<any[] | null>([]);
  //the posting form needs an approved guarantor and payment method first
  const [param, setParam] = useState<any | null>(null);
  const hasRun = useRef(false);

  const pageConfig = new PageConfig(
    `New Monthly Posting`,
    "",
    "",
    "User",
    `monthly-posting/param/${user.userid}`,
    [Assist.ROLE_MEMBER],
  );

  pageConfig.Id = eId == undefined ? 0 : Number(eId);

  //load posting param and id if a
  useEffect(() => {
    //check if initialized
    if (hasRun.current) return;
    hasRun.current = true;
   
    //check permissions and audit
    if (!Assist.checkPageAuditPermission(pageConfig, user)) {
      Assist.redirectUnauthorized(navigate);
      return;
    }

    setLoading(true);

    setTimeout(() => {
      Assist.loadData("Monthly Posting Param", pageConfig.UpdateUrl)
        .then((data) => {
          if (pageConfig.Id != 0) {
            Assist.loadData("Monthly Posting", `monthly-posting/id/${eId}`)
              .then((postData) => {
                setLoading(false);
                updateVaues(data);
                updatePosting(postData);
              })
              .catch((message) => {
                setLoading(false);
                setError(true);
                Assist.showMessage(message, "error");
              });
          } else {
            setLoading(false);
            updateVaues(data);
            setError(false);
          }
        })
        .catch((message) => {
          setLoading(false);
          setError(true);
          Assist.showMessage(message, "error");
        });
    }, Assist.DEV_DELAY);
  }, []);

  useEffect(() => {
    updateSummary();
  }, [
    postingSavings,
    postingShares,
    postingSocial,
    postingPenalty,
    postingLoanInterestPayment,
    postingLoanMonthPayment,
    postingLoanApplication,
    postingAttendanceType,
    postingDate,
    creditAvailable,
    latePostingStartDate,
  ]);

  const updatePosting = (data: any) => {
    const postDate = data.date.split("T")[0];

    setPostingDate(postDate);
    setPostingSavings(data.saving);
    setPostingShares(data.shares);

    setPostingPayMethod(data.payment_method_id);
    setPostingGuarantor(data.guarantor_id);

    setPostingAttendanceType(data.meeting_attendance);

    setPostingLoanApplication(data.loan_application);
    setPostingComments(data.comments);

    if (data.status.status_name == "Submitted") {
      setError(true);
      Assist.showMessage(
        "This monthly posting has already been submitted and cannot be edited",
        "error",
      );
    } else {
      setError(false);
    }
  };
  const reloadParam = () => {
    Assist.loadData("Monthly Posting Param", pageConfig.UpdateUrl)
      .then((data: any) => {
        setParam(data);
        updateVaues(data);
      })
      .catch((message) => Assist.showMessage(message, "error"));
  };

  const updateVaues = (data: any) => {
    setParam(data);
    setPostingMember(data.member);

    setPostingGuarantor(data.member.guarantor_id);
    setPostingPayMethod(data.member.payment_method_id);

    setPostingPayMethodData(data.paymentMethods);
    setPostingGuarantorData(data.guarantors);

    // use the period's actual late-posting-start date. The Sunday-anchored
    // windows can fall in a different calendar month than today (e.g. the
    // December cycle opens 29 Nov and its late window starts 03 Dec), so
    // grafting the bare day number onto today's month gave the wrong month.
    setLatePostingStartDate(data.config.late_posting_date_start);

    setLatePostingStartDay(data.latePostingStartDay);

    setSavingsMultiple(data.config.saving_multiple);
    setSharesMultiple(data.config.shares_multiple);
    setSocialMin(data.config.social_min);

    setTotalSavingsAmount(data.totalSavings);

    setLoanInterestPercent(data.config.loan_interest_rate);
    setLoanSavingsRatio(data.config.loan_saving_ratio);
    setLoanApplyLimit(data.config.loan_apply_limit);

    setLatePostingFee(data.config.late_posting_rate);
    setLateMeetingFee(data.config.late_meeting_rate);
    setMissedMeetingFee(data.config.missed_meeting_rate);

    setApprovalLevels(data.config.approval_levels);

    setPostingSocial(data.config.social_min);

    //load penlaties
    setPenaltyData(data.penalties);

    //use calculated penalty
    setPostingPenalty(data.totalPenaltiesAmount);

    //credit from earlier overpayments
    setCreditAvailable(data.totalCredit ?? 0);

    //check loans
    if (data.loan) {
      const schedule = data.loanSchedule;
      const balance = schedule.balance;
      setLoanSchedule(schedule);

      setLoanBalance(balance);

      const loan = {
        ...data.loan,
        //the whole loan: the new money plus any balance carried into it
        amount: schedule.amount,
        totalLoanPaymentsAmount: data.totalLoanPaymentsAmount,
        totalLoanPaymentsNo: data.totalLoanPaymentsNo,
        balanceAmount: balance,
      };

      //load loans
      const loans: any[] = [loan];

      setLoanData(loans);
      setLoanPayments(data.totalLoanPaymentsNo);
      setCurrentLoan(data.loan);

      //one-time interest, at the rate of the month the loan was taken
      setPostingLoanInterestPayment(schedule.interest_due);

      if (schedule.must_clear) {
        //the loan term has ended: the whole balance is due
        setPostingLoanMonthPayment(balance);
        setMinPostingLoanMonthPayment(balance);
      } else if (data.totalLoanPaymentsNo == 0) {
        //first month: at least the first-month percentage
        const loanRepaymentAmount = Math.min(schedule.first_repayment, balance);
        setPostingLoanMonthPayment(loanRepaymentAmount);
        setMinPostingLoanMonthPayment(loanRepaymentAmount);
      } else {
        //has paid, can pay any amount up to the balance
        setPostingLoanMonthPayment(null);
        setMinPostingLoanMonthPayment(0);
      }
    }
  };

  useEffect(() => {
    if (loanSchedule && !isRollover()) {
      setPostingLoanInterestPayment(loanSchedule.interest_due);
    }
  }, [postingLoanApplication, postingLoanMonthPayment]);

  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let result = confirm(
      "Are you sure you want to submit this monthly posting?",
      "Confirm submission",
    );
    result.then((dialogResult) => {
      if (dialogResult) {
        submitPosting();
      }
    });
  };

  const submitPosting = () => {
    setSaving(true);

    const periodDate = new Date(postingDate);
    const periodId = Assist.getDatePeriodId(periodDate);

    const totalContributions = getContributions();

    const postData = {
      type: 1,
      user_id: user.userid,
      user_action_id: user.userid,
      period_id: periodId,
      meeting_attendance: postingAttendanceType,
      missed_meeting_penalty: isAbsenteePosting() ? missedMeetingFee : 0,
      mid_status: Assist.POSTING_MONTHLY,
      date: `${postingDate} ${Assist.getCurrentTime()}`,
      saving_mon: postingSavings,
      saving_mid: 0,
      saving: postingSavings,
      shares: postingShares,
      social: postingSocial,
      penalty: postingPenalty,
      penalty_list: penaltyData,
      loan_interest: postingLoanInterestPayment,
      loan_month_repayment: postingLoanMonthPayment,
      loan_application_mon: postingLoanApplication,
      loan_application_mid: 0,
      loan_application: postingLoanApplication,
      loan_refinance: getLoanRefinanceState(),
      loan_carried: getCarriedAmount(),
      guarantor_required: requireGuarantor()
        ? Assist.RESPONSE_YES
        : Assist.RESPONSE_NO,
      guarantor_user_email: postingMember.guar_email,
      late_post_penalty: islatePosting() ? latePostingFee : 0,
      status_id: Assist.STATUS_SUBMITTED,
      approval_levels: approvalLevels,
      comments: postingComments,
      contribution_total: totalContributions,
      deposit_total: getDepositAmount(),
      receive_total: getReceiveAmount(),
      credit: getCreditUsed(),
      payment_method_id: postingPayMethod,
      guarantor_id: postingGuarantor,
      stage_id: Assist.STAGE_SUBMITTED,
    };

    setTimeout(() => {
      Assist.postPutData(
        pageConfig.Title,
        pageConfig.Id == 0
          ? `monthly-posting/create`
          : `monthly-posting/update/${pageConfig.Id}`,
        postData,
        pageConfig.Id,
      )
        .then((data) => {
          setSaving(false);

          Assist.showMessage(
            "You have successfully submitted the monthly posting!",
            "success",
          );

          navigate(`/my/monthly-posting/list`);
        })
        .catch((message) => {
          setSaving(false);

          Assist.showMessage(message, "error");
        });
    }, Assist.DEV_DELAY);
  };

  const allowLoanInterestPayment = () => {
    //check if there is a loan whose interest has not been paid
    if (currentLoan != null && loanSchedule?.interest_due > 0) {
      return true;
    } else {
      return false;
    }
  };

  const requireGuarantor = () => {
    //check if loan requires guarantor
    return postingLoanApplication! >= loanApplyLimit!;
  };

  const isMobileMoney = () => {
    //check if there is a loan
    if (postingPayMethod == null) {
      return false;
    } else {
      return postingPayMethod != "Bank Transfer";
    }
  };

  const allowLoanPayment = () => {
    //check if there is a loan
    return currentLoan != null;
  };

  //a loan can always be asked for: over a balance this posting does not clear,
  //the balance is carried into the new loan (a rollover, the group's way)
  const allowLoanApplication = () => true;

  const isRollover = () =>
    currentLoan != null &&
    (postingLoanApplication ?? 0) > 0 &&
    (postingLoanMonthPayment ?? 0) < loanBalance;

  //what goes into the new loan: the balance not repaid now, and the interest
  //when it is not paid now
  const getCarriedAmount = () => {
    if (!isRollover()) return 0;
    const unpaidInterest =
      (postingLoanInterestPayment ?? 0) > 0 ? 0 : loanSchedule?.interest_due ?? 0;
    return loanBalance - (postingLoanMonthPayment ?? 0) + unpaidInterest;
  };

  const getLoanRefinanceState = () => {
    if (currentLoan == null) {
      return Assist.LOAN_REFINANCE_NOLOAN;
    } else if ((postingLoanMonthPayment ?? 0) >= loanBalance) {
      return Assist.LOAN_REFINANCE_YES;
    } else {
      return isRollover() ? Assist.LOAN_REFINANCE_ROLLOVER : Assist.LOAN_REFINANCE_NO;
    }
  };

  const loanRefinanceText = () => {
    switch (getLoanRefinanceState()) {
      case Assist.LOAN_REFINANCE_YES:
        return "Yes - this posting clears the loan";
      case Assist.LOAN_REFINANCE_ROLLOVER:
        return "Rollover - the balance is carried into the new loan";
      default:
        return "No";
    }
  };

  const loanInterestLabel = () => "Loan Interest";

  // the breakdown shown under the field, e.g. "5% of ZMW 8,050.00 = ZMW 402.50".
  // Uses the real period rate and the amount it is charged on, not the stored
  // interest_rate (a synthetic per-balance rate for brought-forward loans).
  const loanInterestDetail = () => {
    if (!allowLoanInterestPayment()) return "";
    return `${loanSchedule.interest_rate_applied}% of ${Assist.formatCurrency(
      loanSchedule.interest_base,
    )} = ${Assist.formatCurrency(loanSchedule.interest_due)}`;
  };

  const loanInterestValue = () => {
    if (currentLoan != null) {
      //loan available
      return "You have already paid interest on current loan";
    } else {
      //no loan available
      return "You do not have an active loan";
    }
  };

  const loanPaymentLabel = () => {
    // the percentage belongs on the Loan Interest label, not here
    return "Loan Repayment";
  };

  const islatePosting = () => {
    const isLate = postingDate >= latePostingStartDate!;
    return isLate;
  };

  const isAbsenteePosting = () => {
    const isAbsentee = postingAttendanceType == "No";
    return isAbsentee;
  };

  const getContributions = () => {
    let total =
      postingSavings! +
      postingShares! +
      postingSocial! +
      postingPenalty! +
      postingLoanInterestPayment! +
      postingLoanMonthPayment!;

    if (islatePosting()) {
      total += latePostingFee!;
    }
    if (isAbsenteePosting()) {
      total += missedMeetingFee!;
    }
    return total;
  };

  //the part of the credit used for this posting (the rest stays for later)
  const getCreditUsed = () => Math.min(creditAvailable, Math.max(getContributions(), 0));

  const getLoanAmount = () => {
    return allowLoanApplication() ? postingLoanApplication! * -1 : 0;
  };

  const getDepositAmount = () => {
    const contributions = getContributions() - getCreditUsed();
    const loan = getLoanAmount();

    if (contributions >= Math.abs(loan)) {
      return contributions - Math.abs(loan);
    } else {
      return 0;
    }
  };

  const getReceiveAmount = () => {
    const contributions = getContributions() - getCreditUsed();
    const loan = getLoanAmount();

    if (contributions < Math.abs(loan)) {
      return Math.abs(loan) - contributions;
    } else {
      return 0;
    }
  };

  const updateSummary = () => {
    const summaryItems = [];

    //savings
    summaryItems.push({
      id: 1,
      name: "Shares (Osawe)",
      type: "Contribution",
      amount: postingSavings ?? 0,
    });

    //shares
    summaryItems.push({
      id: 2,
      name: "Shares (Osacco)",
      type: "Contribution",
      amount: postingShares ?? 0,
    });

    //social
    summaryItems.push({
      id: 3,
      name: "Social",
      type: "Contribution",
      amount: postingSocial! ?? 0,
    });

    //penalty
    summaryItems.push({
      id: 4,
      name: "Penalty",
      type: "Contribution",
      amount: postingPenalty ?? 0,
    });

    //penalty
    if (islatePosting()) {
      summaryItems.push({
        id: 13,
        name: "Late Posting Fee",
        type: "Contribution",
        amount: latePostingFee ?? 0,
      });
    }

    if (isAbsenteePosting()) {
      summaryItems.push({
        id: 13,
        name: "Meeting Absence Fee",
        type: "Contribution",
        amount: missedMeetingFee ?? 0,
      });
    }
    //loan interest

    summaryItems.push({
      id: 13,
      name: "Loan Interest",
      type: "Contribution",
      amount: postingLoanInterestPayment ?? 0,
    });

    //loan repayment

    summaryItems.push({
      id: 13,
      name: "Loan Repaymeent",
      type: "Contribution",
      amount: postingLoanMonthPayment ?? 0,
    });

    //loan repayment

    summaryItems.push({
      id: 13,
      name: "Loan Application",
      type: "Earning",
      amount: getLoanAmount(),
    });

    //overpayment credit
    if (getCreditUsed() > 0) {
      summaryItems.push({
        id: 20,
        name: "Overpayment Credit",
        type: "Earning",
        amount: -getCreditUsed(),
      });
    }

    setSummaryData(summaryItems);
  };

  const missingPrerequisites =
    pageConfig.Id == 0 &&
    param != null &&
    (param.guarantors.length == 0 || param.paymentMethods.length == 0);

  //the period has to be opened by an administrator first
  if (pageConfig.Id == 0 && param != null && param.config.posting_state != Assist.STATE_OPEN) {
    return (
      <div id="pageRoot" className="page-content">
        <Titlebar title={pageConfig.Title} section={""} icon={""} url="#"></Titlebar>
        <Row>
          <Col sz={12} sm={12} lg={7}>
            <Card title={`Monthly posting for ${param.config.period_name}`} showHeader={true}>
              <p className="mb-2">
                <i className="fa fa-lock"></i> Monthly postings for{" "}
                <strong>{param.config.period_name}</strong> are not open yet.
              </p>
              <p className="text-muted mb-0">
                The administrators open postings each month. You will be emailed as
                soon as you can make your posting.
              </p>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }

  if (missingPrerequisites) {
    return (
      <div id="pageRoot" className="page-content">
        <Titlebar
          title={pageConfig.Title}
          section={"Administration"}
          icon={"home"}
          url="#"
        ></Titlebar>
        <Row>
          <Col sz={12} sm={12} lg={7}>
            <PostingPrerequisites param={param} onChanged={reloadParam} />
          </Col>
        </Row>
      </div>
    );
  }

  return (
    <div id="pageRoot" className="page-content">
      <LoadPanel
        shadingColor="rgba(248, 242, 242, 0.9)"
        position={{ of: "#pageRoot" }}
        visible={loading}
        showIndicator={true}
        shading={true}
        showPane={true}
        hideOnOutsideClick={false}
      />
      <Titlebar
        title={pageConfig.Title}
        section={"Administration"}
        icon={"home"}
        url="#"
      ></Titlebar>
      {/* end widget */}

      {/* chart start */}
      <Row>
        <Col sz={12} sm={12} lg={12}>
          <Card title="Applicant" showHeader={false}>
            <MemberHeader
              title={user.name}
              description="Current Cumulative Shares (Osawe)"
            />
            <h4 className="font-bold text-success">
              {Assist.formatCurrency(totalSavingsAmount!)}
            </h4>
          </Card>
        </Col>
      </Row>
      <form id="formMain" onSubmit={onFormSubmit}>
        <Row>
          <Col sz={12} sm={12} lg={7}>
            <Card title="Details" showHeader={false}>
              <div className="form">
                <div className="dx-fieldset">
                  <div className="dx-fieldset-header">Period</div>
                  <div className="dx-field">
                    <div className="dx-field-label">Current</div>
                    <div className="dx-field-value-static">
                      {" "}
                      {Assist.formatDateLong(postingDate)}
                    </div>
                  </div>
                  <div className="dx-field">
                    <div className="dx-field-label">Late Posting Start</div>
                    <div className="dx-field-value-static">
                      {" "}
                      {Assist.formatDateLong(latePostingStartDate!)}
                    </div>
                  </div>
                  <div className="dx-field">
                    <div className="dx-field-label">Posting Status</div>
                    <div className="dx-field-value-static">
                      <strong
                        className={`text-${
                          islatePosting() ? "danger" : "success"
                        }`}
                      >
                        {islatePosting() ? "Late" : "Early"} Posting
                      </strong>
                    </div>
                  </div>
                  {islatePosting() && (
                    <div className="dx-field">
                      <div className="dx-field-label">Late Posting Fee</div>
                      <div className="dx-field-value-static">
                        <strong className="text-danger">
                          {Assist.formatCurrency(latePostingFee!)}
                        </strong>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>
            <Card title="Details" showHeader={false}>
              <div className="form">
                <div className="dx-fieldset">
                  <div className="dx-fieldset-header">
                    Shares & Contributions
                  </div>
                  <div className="dx-field">
                    <div className="dx-field-label">Shares (Osawe)</div>
                    <NumberBox
                      className="dx-field-value"
                      value={postingSavings!}
                      placeholder="Shares (Osawe)"
                      disabled={error || saving || saving}
                      onValueChange={(value) => setPostingSavings(value)}
                    >
                      <Validator>
                        <RequiredRule message="Shares (Osawe) amount required" />
                        <CustomRule
                          validationCallback={(e) => {
                            if (
                              Number(e.value) % savingsMultiple! == 0 &&
                              Number(e.value) > 0
                            ) {
                              return true;
                            } else {
                              return false;
                            }
                          }}
                          message={`Shares (Osawe) amount must be in multiples of ${savingsMultiple}`}
                        />
                      </Validator>
                    </NumberBox>
                  </div>
                  <div className="dx-field">
                    <div className="dx-field-label">Shares (Osacco)</div>
                    <NumberBox
                      className="dx-field-value"
                      value={postingShares!}
                      placeholder="Shares (Osacco)"
                      disabled={error || saving || saving}
                      onValueChange={(value) => setPostingShares(value)}
                      min={0.0}
                    >
                      <Validator>
                        <RequiredRule message="Shares (Osacco) amount required" />
                        <CustomRule
                          validationCallback={(e) => {
                            if (
                              Number(e.value) % sharesMultiple! == 0 &&
                              Number(e.value) != 0
                            ) {
                              return true;
                            } else {
                              return false;
                            }
                          }}
                          message={`Shares (Osacco) amount must be in multiples of ${sharesMultiple}`}
                        />
                      </Validator>
                    </NumberBox>
                  </div>
                  <div className="dx-field">
                    <div className="dx-field-label">Social Fund</div>
                    <NumberBox
                      className="dx-field-value"
                      value={postingSocial!}
                      placeholder="Social Fund"
                      disabled={true}
                      onValueChange={(value) => setPostingSocial(value)}
                      min={0.0}
                    >
                      <Validator>
                        <RequiredRule message="Social fund amount required" />
                        <CustomRule
                          validationCallback={(e) =>
                            Number(e.value) >= socialMin!
                          }
                          message={`Social amount must be greater or equal to ${socialMin}`}
                        />
                      </Validator>
                    </NumberBox>
                  </div>
                  <div className="dx-field">
                    <div className="dx-field-label">Penalty</div>
                    <NumberBox
                      className="dx-field-value"
                      value={postingPenalty!}
                      placeholder="Penalty"
                      disabled={true}
                      min={0.0}
                    >
                      <Validator>
                        <RequiredRule message="Penalty amount required" />
                      </Validator>
                    </NumberBox>
                  </div>
                  <div className="dx-field">
                    <div className="dx-field-label">Payment Method</div>
                    <SelectBox
                      className="dx-field-value"
                      placeholder="Payment Method"
                      dataSource={postingPayMethodData}
                      valueExpr={"id"}
                      displayExpr={"name"}
                      itemTemplate={(twn) =>
                        `${twn.name} - ${twn.type}${
                          twn.status_id == Assist.STATUS_APPROVED ? "" : " (awaiting approval)"
                        }`
                      }
                      onValueChange={(value) => setPostingPayMethod(value)}
                      validationMessagePosition="left"
                      value={postingPayMethod}
                      disabled={error}
                    >
                      <Validator>
                        <RequiredRule message="Prefered payment method is required" />
                      </Validator>
                    </SelectBox>
                  </div>
                  <div className="dx-field">
                    <div className="dx-field-label">Guarantor</div>
                    <SelectBox
                      className="dx-field-value"
                      placeholder="Guarantor"
                      dataSource={postingGuarantorData}
                      valueExpr={"id"}
                      displayExpr={"guar_email"}
                      itemTemplate={(twn) =>
                        `${twn.guar_fname} - ${twn.guar_lname}`
                      }
                      onValueChange={(value) => setPostingGuarantor(value)}
                      validationMessagePosition="left"
                      value={postingGuarantor}
                      disabled={error}
                    >
                      <Validator>
                        <RequiredRule message="Guarantor is required" />
                      </Validator>
                    </SelectBox>
                  </div>
                </div>
              </div>
            </Card>

            <Card title="Details" showHeader={false}>
              <div className="form">
                <div className="dx-fieldset">
                  <div className="dx-fieldset-header">Interest</div>
                  <div className="dx-field">
                    <div className="dx-field-label">{loanInterestLabel()}</div>
                    {allowLoanInterestPayment() && (
                      <NumberBox
                        className="dx-field-value"
                        value={postingLoanInterestPayment!}
                        placeholder={loanInterestLabel()}
                        disabled={error || saving || !isRollover()}
                        onValueChange={(value) =>
                          setPostingLoanInterestPayment(value)
                        }
                      >
                        <Validator>
                          <RequiredRule
                            message={`${loanSchedule?.interest_rate_applied}% loan interest amount required`}
                          />
                          <CustomRule
                            validationCallback={(e) =>
                              isRollover()
                                ? Number(e.value) == 0 ||
                                  Number(e.value) == loanSchedule?.interest_due
                                : Number(e.value) == loanSchedule?.interest_due
                            }
                            message={`Pay the interest of ${Assist.formatCurrency(
                              loanSchedule?.interest_due,
                            )}${isRollover() ? ", or 0 to carry it into the new loan" : ""}`}
                          />
                        </Validator>
                      </NumberBox>
                    )}
                    {allowLoanInterestPayment() && (
                      <div className="dx-field-value-static text-muted">
                        {loanInterestDetail()}
                      </div>
                    )}
                    {allowLoanInterestPayment() && isRollover() && (
                      <div className="dx-field-value-static text-muted">
                        Rolling over: pay the interest now, or enter 0 to carry it into the new loan
                      </div>
                    )}
                    {!allowLoanInterestPayment() && (
                      <div className="dx-field-value-static">
                        <strong>{loanInterestValue()}</strong>
                      </div>
                    )}
                  </div>
                </div>
                <div className="dx-fieldset">
                  <div className="dx-fieldset-header">Loan Repayment</div>
                  {allowLoanPayment() && (
                    <div className="dx-field">
                      <div className="dx-field-label">Loan Balance</div>
                      <div className="dx-field-value-static">
                        <strong className="text-danger">
                          {Assist.formatCurrency(loanBalance)}
                        </strong>
                      </div>
                    </div>
                  )}
                  {allowLoanPayment() && loanSchedule && (
                    <div className="dx-field">
                      <div className="dx-field-label">Loan Month</div>
                      <div className="dx-field-value-static">
                        {loanSchedule.month} of {loanSchedule.term_months}
                        {loanSchedule.must_clear && (
                          <strong className="text-danger">
                            {" "}
                            - term ended, the full balance is due
                          </strong>
                        )}
                      </div>
                    </div>
                  )}
                  {allowLoanPayment() && loanSchedule?.arrears > 0 && (
                    <div className="dx-field">
                      <div className="dx-field-label">Arrears</div>
                      <div className="dx-field-value-static">
                        <strong className="text-danger">
                          {Assist.formatCurrency(loanSchedule.arrears)}
                        </strong>
                      </div>
                    </div>
                  )}
                  <div className="dx-field">
                    <div className="dx-field-label">{loanPaymentLabel()}</div>
                    {allowLoanPayment() && (
                      <NumberBox
                        className="dx-field-value"
                        value={postingLoanMonthPayment!}
                        max={loanBalance}
                        placeholder={loanPaymentLabel()}
                        disabled={
                          error || saving || saving || !allowLoanAmountChange
                        }
                        onValueChange={(value) =>
                          setPostingLoanMonthPayment(value)
                        }
                      >
                        <Validator>
                          <RequiredRule
                            message={`${loanPaymentLabel()} amount requred`}
                          />
                          <CustomRule
                            validationCallback={(e) =>
                              //rolling over: any amount, the rest is carried into the new loan
                              Number(e.value) >=
                              (isRollover() ? 0 : minPostingLoanMonthPayment)
                            }
                            message={`Loan repayment must be >= ${Assist.formatCurrency(
                              minPostingLoanMonthPayment,
                            )}, unless you take a new loan (the balance is then carried into it)`}
                          />
                        </Validator>
                      </NumberBox>
                    )}
                    {!allowLoanPayment() && (
                      <div className="dx-field-value-static">
                        <strong>No active loan</strong>
                      </div>
                    )}
                  </div>

                  {allowLoanPayment() && (
                    <div className="dx-field">
                      <div className="dx-field-label">Loan Refinance</div>
                      <div className="dx-field-value-static">
                        <strong>{loanRefinanceText()}</strong>
                      </div>
                    </div>
                  )}
                </div>
                <div className="dx-fieldset">
                  <div className="dx-fieldset-header">Loan Application</div>
                  <div className="dx-field">
                    <div className="dx-field-label">
                      Max Loan Amount ({loanSavingsRatio}X Shares (Osawe))
                    </div>
                    <div className="dx-field-value-static">
                      <strong className="text-success">
                        {Assist.formatCurrency(
                          (totalSavingsAmount! + postingSavings!) *
                            loanSavingsRatio!,
                        )}
                      </strong>
                    </div>
                  </div>
                  <div className="dx-field">
                    <div className="dx-field-label">Loan Amount</div>
                    {allowLoanApplication() && (
                      <NumberBox
                        className="dx-field-value"
                        value={postingLoanApplication!}
                        placeholder="Loan Amount"
                        disabled={error || saving || saving}
                        onValueChange={(value) =>
                          setPostingLoanApplication(value)
                        }
                        min={0.0}
                      >
                        <Validator>
                          <RequiredRule message="Loan amount required" />
                          <CustomRule
                            validationCallback={(e) =>
                              Number(e.value) <=
                              (totalSavingsAmount! + postingSavings!) *
                                loanSavingsRatio!
                            }
                            message={`Loan amount must be ≤ ${loanSavingsRatio} savings`}
                          />
                        </Validator>
                      </NumberBox>
                    )}
                  </div>
                  {isRollover() && (
                    <div className="dx-field">
                      <div className="dx-field-label">Carried From Current Loan</div>
                      <div className="dx-field-value-static">
                        <strong className="text-danger">
                          {Assist.formatCurrency(getCarriedAmount())}
                        </strong>
                      </div>
                    </div>
                  )}
                  {isRollover() && (
                    <div className="dx-field">
                      <div className="dx-field-label">New Loan In All</div>
                      <div className="dx-field-value-static">
                        <strong>
                          {Assist.formatCurrency(
                            (postingLoanApplication ?? 0) + getCarriedAmount(),
                          )}
                        </strong>{" "}
                        <span className="text-muted">
                          interest is charged on the new money only
                        </span>
                      </div>
                    </div>
                  )}
                  <div className="dx-field">
                    <div className="dx-field-label">
                      Require Guarantor Approval
                    </div>
                    <div className="dx-field-value-static">
                      <strong>
                        {requireGuarantor()
                          ? `Yes, ${Assist.formatCurrency(
                              loanApplyLimit!,
                            )} and above`
                          : "No"}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
            <Card title="Details" showHeader={false}>
              <div className="form">
                <div className="dx-fieldset">
                  <div className="dx-fieldset-header">Meeting Attendance</div>
                  <div className="dx-field">
                    <div className="dx-field-label">Attending Meeting</div>
                    <SelectBox
                      className="dx-field-value"
                      placeholder="Meeting Attendance"
                      dataSource={AppInfo.yesNoList}
                      onValueChange={(value) => setPostingAttendanceType(value)}
                      validationMessagePosition="left"
                      value={postingAttendanceType}
                      disabled={error}
                    >
                      <Validator>
                        <RequiredRule message="Meeting attendance is required" />
                      </Validator>
                    </SelectBox>
                  </div>
                  {isAbsenteePosting() && (
                    <div className="dx-field">
                      <div className="dx-field-label">Meeting Absence Fee</div>
                      <div className="dx-field-value-static">
                        <strong className="text-danger">
                          {Assist.formatCurrency(missedMeetingFee!)}
                        </strong>
                      </div>
                    </div>
                  )}
                </div>
                <div className="dx-fieldset">
                  <div className="dx-fieldset-header">Comments & feedback</div>
                  <div className="dx-field">
                    <div className="dx-field-label">Comments</div>
                    <TextArea
                      className="dx-field-value"
                      placeholder="Comments"
                      disabled={error || saving || saving}
                      height={80}
                      value={postingComments}
                      onValueChange={(value) => setPostingComments(value)}
                    >
                      <Validator>
                        <RequiredRule message="Comments required" />
                      </Validator>
                    </TextArea>
                  </div>
                </div>
              </div>
            </Card>
          </Col>
          <Col sz={12} sm={12} lg={5}>
            <Card title="Loans & Penalties" showHeader={true}>
              <div className="dx-fieldset">
                <div className="dx-fieldset-header">Loans</div>
                <div className="dx-field">
                  <DataGrid
                    className={"dx-card wide-card"}
                    dataSource={loanData}
                    keyExpr={"id"}
                    noDataText={"You have no active loans"}
                    showBorders={false}
                    focusedRowEnabled={false}
                    defaultFocusedRowIndex={0}
                    columnAutoWidth={true}
                    columnHidingEnabled={true}
                  >
                    <Paging defaultPageSize={10} />
                    <Pager showPageSizeSelector={true} showInfo={true} />
                    <Column
                      dataField="id"
                      caption="ID"
                      visible={false}
                      hidingPriority={8}
                    ></Column>
                    <Column
                      dataField="date"
                      caption="Date"
                      dataType="date"
                      format={"dd MMM yyy"}
                      hidingPriority={7}
                      visible={true}
                    ></Column>
                    <Column
                      dataField="amount"
                      caption="Amount ZMW"
                      format={",##0.###"}
                      hidingPriority={6}
                    ></Column>
                    <Column
                      dataField="balanceAmount"
                      caption="Balance ZMW"
                      format={",##0.###"}
                      hidingPriority={5}
                    ></Column>
                    <Column
                      dataField="interest_rate"
                      caption="Interest (%)"
                      format={",##0.###"}
                      hidingPriority={4}
                    ></Column>
                    <Column
                      dataField="term_months"
                      caption="Term"
                      hidingPriority={3}
                    ></Column>
                    <Column
                      dataField="totalLoanPaymentsAmount"
                      caption="Total Paid (ZMW)"
                      format={",##0.###"}
                      hidingPriority={2}
                    ></Column>
                    <Column
                      dataField="totalLoanPaymentsNo"
                      caption="No Payments"
                      hidingPriority={1}
                    ></Column>
                  </DataGrid>
                </div>
                <div className="dx-fieldset-header">Penalties</div>
                <div className="dx-field">
                  <DataGrid
                    className={"dx-card wide-card"}
                    dataSource={penaltyData}
                    keyExpr={"id"}
                    noDataText={"You have no active penalties"}
                    showBorders={false}
                    focusedRowEnabled={false}
                    defaultFocusedRowIndex={0}
                    columnAutoWidth={true}
                    columnHidingEnabled={true}
                  >
                    <Paging defaultPageSize={10} />
                    <Pager showPageSizeSelector={true} showInfo={true} />
                    <Column
                      dataField="id"
                      caption="ID"
                      visible={false}
                      hidingPriority={7}
                    ></Column>
                    <Column
                      dataField="date"
                      caption="Date"
                      dataType="date"
                      format={"dd MMM yyy"}
                      hidingPriority={6}
                    ></Column>
                    <Column
                      dataField="type.type_name"
                      caption="Type"
                      groupIndex={0}
                      format={",##0.###"}
                      hidingPriority={4}
                    ></Column>
                    <Column
                      dataField="amount"
                      caption="Amount ZMW"
                      format={",##0.###"}
                      hidingPriority={5}
                    ></Column>
                    <Column
                      dataField="ptype.type_name"
                      caption="Penalty Type"
                      format={",##0.###"}
                      hidingPriority={4}
                    ></Column>
                    <Summary>
                      <GroupItem
                        column="amount"
                        summaryType="sum"
                        valueFormat=",##0.##"
                        displayFormat="Total ZMW: {0}"
                        showInGroupFooter={true}
                      />
                    </Summary>
                  </DataGrid>
                </div>
              </div>
            </Card>
            <Card title="Posting Summary" showHeader={true}>
              <div className="dx-fieldset">
                <div className="dx-fieldset-header">Contribution & Loans</div>
                <div className="dx-field">
                  <DataGrid
                    className={"dx-card wide-card"}
                    dataSource={summryData}
                    keyExpr={"id"}
                    noDataText={"No contributions and loans"}
                    showBorders={false}
                    focusedRowEnabled={false}
                    defaultFocusedRowIndex={0}
                    columnAutoWidth={true}
                    columnHidingEnabled={true}
                  >
                    <Paging defaultPageSize={15} />
                    <Pager showPageSizeSelector={false} showInfo={true} />
                    <Column
                      dataField="id"
                      caption="ID"
                      visible={false}
                      hidingPriority={7}
                    ></Column>
                    <Column
                      dataField="type"
                      caption="Type"
                      groupIndex={0}
                      format={",##0.###"}
                      hidingPriority={4}
                    ></Column>
                    <Column
                      dataField="name"
                      caption="Name"
                      hidingPriority={6}
                    ></Column>
                    <Column
                      dataField="amount"
                      caption="Amount ZMW"
                      format={",##0.###"}
                      hidingPriority={7}
                    ></Column>
                    <Summary>
                      <GroupItem
                        column="amount"
                        summaryType="sum"
                        valueFormat=",##0.##"
                        displayFormat="Total ZMW: {0}"
                        showInGroupFooter={true}
                      />
                      <TotalItem
                        column="amount"
                        summaryType="sum"
                        displayFormat="Total Deposit Amount ZMW: {0}"
                      />
                    </Summary>
                  </DataGrid>
                </div>
                {creditAvailable > 0 && (
                  <div className="dx-field">
                    <div className="dx-field-label">Credit Applied ZMW</div>
                    <div className="dx-field-value-static">
                      <strong className="text-success">
                        {Assist.formatCurrency(getCreditUsed())}
                      </strong>{" "}
                      <span className="text-muted">
                        from your overpayment credit of {Assist.formatCurrency(creditAvailable)}
                        {creditAvailable > getCreditUsed()
                          ? ` (${Assist.formatCurrency(creditAvailable - getCreditUsed())} is kept for your next posting)`
                          : ""}
                      </span>
                    </div>
                  </div>
                )}
                <div className="dx-field">
                  <div className="dx-field-label">Deposit Amount ZMW</div>
                  <div className="dx-field-value-static">
                    <strong className="text-danger">
                      {Assist.formatCurrency(getDepositAmount())}
                    </strong>
                  </div>
                </div>
                <div className="dx-field">
                  <div className="dx-field-label">Receive Amount ZMW</div>
                  <div className="dx-field-value-static">
                    <strong className="text-success">
                      {Assist.formatCurrency(getReceiveAmount())}
                    </strong>{" "}
                  </div>
                </div>
                <div className="dx-field">
                  <ValidationSummary id="summaryMain" />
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
                    <span className="dx-button-text">Submit for Review</span>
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

export default PostMonthly;
