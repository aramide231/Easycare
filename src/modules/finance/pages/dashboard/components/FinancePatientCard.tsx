import { Expand, Undo2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import clientimage from "@hmo/assets/image/haywhy.jpg";
import type { RecentPayment } from "../data/mockRecentPayments";
import { formatNaira } from "../lib/formatCurrency";
import { getPaymentTypeClass } from "../lib/paymentTypeStyles";

type Props = {
  payment: RecentPayment;
};

const FinancePatientCard = ({ payment }: Props) => {
  const navigate = useNavigate();

  return (
    <div className="flex w-full max-w-[15rem] flex-col overflow-hidden rounded-[15px] border border-[#D4D4D4] bg-white">
      <div className="p-3">
        <div className="flex items-center gap-2.5">
          <img
            src={clientimage}
            alt={payment.patientName}
            className="h-10 w-10 rounded-full object-cover"
          />
          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-normal text-gray-900">
              {payment.patientName}
            </h3>
            <p className="truncate text-sm font-light text-[#626262]">
              ID: {payment.patientId}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <button
            type="button"
            onClick={() =>
              navigate(`/finance/patient-profile/${payment.id}`, {
                state: { payment },
              })
            }
            className="flex w-full items-center justify-center gap-1 rounded-lg border border-[#573FD1] bg-[#573FD1] px-3 py-1.5 text-xs font-medium text-white"
          >
            <Expand size={14} />
            View Patient&apos;s Profile
          </button>
          <button
            type="button"
            className="flex w-full items-center justify-center gap-1 rounded-lg border border-[#573FD1] bg-[#EEECFA] px-3 py-1.5 text-xs font-medium text-[#573FD1]"
          >
            <Undo2 size={14} />
            Prev. Payment Records
          </button>
        </div>
      </div>

      <div className="border-t border-[#D4D4D4] px-3 py-3">
        <div className="space-y-6 text-xs">
          <div>
            <h4 className="mb-2 font-medium text-[#573FD1]">
              Payment Details :
            </h4>
            <div className="space-y-2 text-gray-900">
              <p>Invoice : {payment.invoiceNumber}</p>
              <p>Amount Paid : {formatNaira(payment.amountPaid)}</p>
              <p>Payment Mode : {payment.paymentMode}</p>
              <p>
                Patient Type :{" "}
                <span
                  className={`ml-1 rounded px-1.5 py-0.5 text-[11px] font-medium ${getPaymentTypeClass(payment.patientType)}`}
                >
                  {payment.patientType}
                </span>
              </p>
              <p>Payment Desc : {payment.paymentDesc}</p>
              <p>RX Guide : {payment.rxGuide}</p>
            </div>
          </div>

          <div>
            <h4 className="mb-2 font-medium text-[#573FD1]">Contact :</h4>
            <div className="space-y-2 text-gray-900">
              <p>Phone : {payment.phoneNumber}</p>
              <p>Gender : {payment.gender}</p>
              <p>Address : {payment.address}</p>
              <p>Relationship : {payment.relationship}</p>
              <p>Registered : {payment.regDate}</p>
              <p>Reg. Time : {payment.regTime}</p>
              <p>Processed By : {payment.staff}</p>
            </div>
          </div>

          <div>
            <h4 className="mb-2 font-medium text-[#573FD1]">
              Vital Signs (Prev.) :
            </h4>
            <div className="space-y-2 text-gray-900">
              <p>Blood Pressure : {payment.bloodPressure}</p>
              <p>Heart Rate : {payment.heartRate}</p>
              <p>
                Weight : {payment.weight} | Height : {payment.height}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancePatientCard;
