import { Link } from "react-router-dom";
export function LoanSteps() {
  return (
    <div className="loan-steps">
      <p className="q-title q-title2">
        <p className="q-title q-title1">مراحل درخواست وام</p>
      </p>
      <div className="steps">
        <div className=" step1">
          <img src="../src/assets/step1.png" className="loan-icon" />
          <div className="step">
            <p className="title">ثبت درخواست</p>
            <p>انتخاب محصول و ثبت اطلاعات اولیه</p>
          </div>
        </div>
        <div className=" step2">
          <img src="../src/assets/step2.png" className="loan-icon" />
          <div className="step">
            <p className="title">اعتبار سنجی توسط بانک</p>
            <p>بررسی مدارک و تایید توسط بانک</p>
          </div>
        </div>

        <div className=" step3">
          <img src="../src/assets/step3.png" className="loan-icon" />
          <div className="step">
            <p className="title">تعیین ضامن</p>
            <p>معرفی ضامن و تکمیل مدارک</p>
          </div>
        </div>
        <div className=" step4">
          <img src="../src/assets/step4.png" className="loan-icon" />
          <div className="step">
            <p className="title">پرداخت وام</p>
            <p>واریز مبلغ وام به حساب متقاضی</p>
          </div>
        </div>
      </div>
      <Link to="/products" className="loanStep-btn">
        درخواست وام و مشاوره
      </Link>
    </div>
  );
}
