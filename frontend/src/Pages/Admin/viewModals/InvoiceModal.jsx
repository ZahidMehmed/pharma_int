import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import InvoiceReturnModal from "../Forms/ReturnForm";
import { useDateFormat } from "../../../StoreAndHooks/hooks/useDateFormat";
import {
  createSaleReturn,
  getSaleInvoiceById,
} from "../../../StoreAndHooks/slices/saleInvoiceSlice";
import {
  returnPurchaseInvoice,
  getPurchaseInvoiceById,
} from "../../../StoreAndHooks/slices/purchaseInvSlice";

export default function ViewInvoiceModal({ invoice, onClose, title }) {
  const formatDate = useDateFormat();
  const dispatch = useDispatch();
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);

  const settings = useSelector(
    (state) => state.businessSettings?.settings || {},
  );

  const business = settings.businessDetails || {};
  const invoicePreferences = settings.invoicePreferences || {};
  const currency = business.currency || "PKR";
  const footer =
    invoicePreferences.invoiceFooter || "Thank you for your business.";

  if (!invoice) return null;

  const isPurchase =
    String(title || "")
      .toLowerCase()
      .includes("purchase") || Boolean(invoice.supplier || invoice.vendor);

  const party = isPurchase
    ? invoice.supplier || invoice.vendor || {}
    : invoice.customer || {};

  const customerDetails = invoice.customerDetails || {};
  const prescriberDetails = invoice.prescriberDetails || {};

  const items = invoice.items || [];
  const returnsList = invoice.returnList || [];

  const formatAmount = (value) =>
    Number(value || 0).toLocaleString("en-PK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const handleReturnSubmit = async (returnData) => {
    try {
      if (isPurchase) {
        await dispatch(
          returnPurchaseInvoice({
            id: invoice._id,
            formData: returnData,
          }),
        ).unwrap();

        await dispatch(getPurchaseInvoiceById(invoice._id)).unwrap();
      } else {
        await dispatch(
          createSaleReturn({
            ...returnData,
            invoiceId: invoice._id,
          }),
        ).unwrap();

        await dispatch(getSaleInvoiceById(invoice._id)).unwrap();
      }

      setIsReturnModalOpen(false);
    } catch (error) {
      console.log("Return Error:", error);
    }
  };

  const handlePrint = () => {
    const content = document.getElementById("printable-invoice");
    if (!content) return;

    const printWindow = window.open("", "_blank", "width=800,height=900");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${invoice.invoiceNumber || "Invoice"}</title>
          <script src="https://cdn.tailwindcss.com"><\/script>
          <style>
            @page { margin: 12mm; }
            body {
              font-family: Arial, sans-serif;
              color: #0f172a;
              background: white;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
          </style>
        </head>
        <body class="p-4">
          <div class="max-w-3xl mx-auto">${content.innerHTML}</div>
          <script>
            window.onload = () => setTimeout(() => {
              window.print();
              window.close();
            }, 500);
          <\/script>
        </body>
      </html>
    `);

    printWindow.document.close();
  };

  const Detail = ({ label, value }) => {
    if (!value) return null;

    return (
      <div className="flex min-w-0 items-center gap-1.5 text-[11px]">
        <span className="shrink-0 text-slate-400">{label}:</span>
        <span className="truncate font-medium text-slate-700">{value}</span>
      </div>
    );
  };

  const InfoItem = ({ label, value }) => (
    <div className="min-w-0">
      <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-700">
        {value || "-"}
      </p>
    </div>
  );

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-2 backdrop-blur-sm sm:p-4">
        <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl">
          <div className="flex shrink-0 flex-col gap-3 border-b border-emerald-100 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            {/* Top Row on Mobile / Left Side on Desktop */}
            <div className="flex items-start justify-between gap-2 sm:min-w-0 sm:flex-1">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-slate-900">
                  {title || "Invoice Details"}
                </h3>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  {invoice.invoiceNumber}
                  <span className="mx-1">•</span>
                  {formatDate(invoice.invoiceDate)}
                </p>
              </div>

              {/* Close Button for Mobile Only */}
              <button
                type="button"
                onClick={onClose}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 sm:hidden"
              >
                ×
              </button>
            </div>

            {/* Bottom Row on Mobile / Right Side on Desktop */}
            <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
              <button
                type="button"
                onClick={handlePrint}
                className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                Print
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                Download PDF
              </button>
              <button
                type="button"
                onClick={() => setIsReturnModalOpen(true)}
                className="rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-3 py-1.5 text-[10px] font-semibold text-white shadow-sm transition hover:from-green-700 hover:to-emerald-700"
              >
                + Create Return
              </button>

              {/* Close Button for Desktop Only */}
              <button
                type="button"
                onClick={onClose}
                className="hidden h-7 w-7 items-center justify-center rounded-lg text-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 sm:flex"
              >
                ×
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 sm:p-4">
            <div
              id="printable-invoice"
              className="space-y-4 rounded-lg border border-emerald-200/80 bg-white p-3.5 shadow-sm sm:p-5"
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    {business.logo && (
                      <img
                        src={business.logo}
                        alt="Business logo"
                        className="h-10 w-10 rounded-lg border border-slate-100 object-contain p-1"
                      />
                    )}

                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-bold text-slate-800">
                        {business.businessName || "My Business"}
                      </h4>
                      <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-slate-500">
                        {business.phone && <span>{business.phone}</span>}
                        {business.email && <span>{business.email}</span>}
                      </div>
                    </div>
                  </div>

                  {business.address && (
                    <p className="mt-1.5 text-[10px] text-slate-500">
                      {business.address}
                    </p>
                  )}

                  {business.website && (
                    <p className="text-[10px] text-slate-500">
                      {business.website}
                    </p>
                  )}
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-emerald-700">
                    {isPurchase ? "Purchase Invoice" : "Sales Invoice"}
                  </p>

                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {invoice.invoiceNumber}
                  </p>

                  <p className="mt-0.5 text-[10px] text-slate-500">
                    {formatDate(invoice.invoiceDate)}
                  </p>

                  <span className="mt-1.5 inline-flex rounded-md border border-green-200 bg-green-50 px-2 py-0.5 text-[9px] font-semibold capitalize text-green-700">
                    {invoice.paymentStatus || "Posted"}
                  </span>
                </div>
              </div>

              {isPurchase ? (
                <div className="rounded-lg border border-emerald-100 bg-emerald-50/40 px-3 py-2.5">
                  <h5 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    Distributor Details
                  </h5>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {party.company_name || party.name || "-"}
                        {party.branch_number ? ` - ${party.branch_number}` : ""}
                      </p>
                      {party.distributor_name && (
                        <p className="mt-0.5 text-[10px] text-slate-500">
                          Distributor: {party.distributor_name}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      <Detail label="Phone" value={party.phone} />
                      <Detail label="Email" value={party.email} />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-lg border border-emerald-100 bg-emerald-50/40 px-3 py-2.5">
                    <h5 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      Customer Details
                    </h5>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <InfoItem
                        label="Customer Name"
                        value={customerDetails.name}
                      />
                      <InfoItem
                        label="Contact"
                        value={customerDetails.contact}
                      />
                      <InfoItem label="CNIC" value={customerDetails.cnic} />
                    </div>
                  </div>

                  {(prescriberDetails.doctorName ||
                    prescriberDetails.clinicName ||
                    prescriberDetails.contact) && (
                    <div className="rounded-lg border border-blue-100 bg-blue-50/40 px-3 py-2.5">
                      <h5 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-blue-800">
                        Prescription / Doctor Details
                      </h5>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        <InfoItem
                          label="Doctor Name"
                          value={prescriberDetails.doctorName}
                        />
                        <InfoItem
                          label="Clinic Name"
                          value={prescriberDetails.clinicName}
                        />
                        <InfoItem
                          label="Doctor Contact"
                          value={prescriberDetails.contact}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h5 className="text-xs font-bold text-slate-800">
                    Invoice Items
                  </h5>

                  <span className="rounded-md bg-emerald-50 px-2 py-1 text-[9px] font-semibold text-emerald-700">
                    {items.length} Products
                  </span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-emerald-100">
                  <table className="w-full min-w-[500px] table-fixed text-left text-[11px]">
                    <colgroup>
                      <col className="w-[42%]" />
                      <col className="w-[16%]" />
                      <col className="w-[21%]" />
                      <col className="w-[21%]" />
                    </colgroup>

                    <thead className="bg-emerald-50/70">
                      <tr className="border-b border-emerald-100 text-[9px] font-bold uppercase tracking-wide text-emerald-800">
                        <th className="px-3 py-2.5">Product</th>
                        <th className="px-3 py-2.5 text-center">Qty</th>
                        <th className="px-3 py-2.5 text-center">Unit Price</th>
                        <th className="px-3 py-2.5 text-center">Total</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-emerald-50">
                      {items.map((item, index) => (
                        <tr
                          key={item._id || item.product?._id || index}
                          className="transition hover:bg-emerald-50/30"
                        >
                          <td className="px-3 py-2">
                            <p className="truncate font-semibold text-slate-700">
                              {item.product?.name ||
                                item.productName ||
                                "Product"}
                            </p>
                            <p className="mt-0.5 text-[9px] text-slate-400">
                              {item.product?.sku || "-"}
                            </p>
                          </td>

                          <td className="px-3 py-2 text-center font-medium text-slate-600">
                            {item.quantity}
                          </td>

                          <td className="px-3 py-2 text-center tabular-nums text-slate-600">
                            {formatAmount(item.price)}
                          </td>

                          <td className="px-3 py-2 text-center font-bold tabular-nums text-slate-800">
                            {formatAmount(item.total)}
                          </td>
                        </tr>
                      ))}

                      {!items.length && (
                        <tr>
                          <td
                            colSpan="4"
                            className="py-5 text-center text-[11px] text-slate-400"
                          >
                            No invoice items found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-emerald-100 pt-3 sm:grid-cols-[1fr_260px]">
                <div className="flex flex-col justify-between gap-3">
                  <p className="max-w-xs whitespace-pre-line text-[10px] leading-relaxed text-slate-400">
                    {footer}
                  </p>

                  <div className="text-[9px] text-slate-400">
                    Currency: {currency}
                  </div>
                </div>

                <div className="space-y-1.5">
                  {[
                    ["Subtotal", invoice.subtotal],
                    ["Discount", invoice.discountAmount],
                    ["Tax", invoice.taxAmount],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex justify-between text-[11px] text-slate-500"
                    >
                      <span>{label}</span>
                      <span className="font-semibold tabular-nums text-slate-700">
                        {formatAmount(value)}
                      </span>
                    </div>
                  ))}

                  <div className="flex items-center justify-between border-t border-emerald-100 pt-2">
                    <span className="text-xs font-bold text-slate-800">
                      Grand Total
                    </span>

                    <span className="text-base font-bold tabular-nums text-emerald-700">
                      {formatAmount(invoice.grandTotal)}
                    </span>
                  </div>

                  <div className="space-y-1.5 border-t border-dashed border-slate-200 pt-2">
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>Paid Amount</span>
                      <span className="font-semibold text-slate-700">
                        {formatAmount(invoice.paidAmount)}
                      </span>
                    </div>

                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>Returns</span>
                      <span className="font-semibold text-rose-600">
                        {formatAmount(invoice.returns)}
                      </span>
                    </div>

                    <div className="flex justify-between border-t border-slate-100 pt-2 text-[11px]">
                      <span className="font-bold text-slate-700">
                        Remaining Balance
                      </span>

                      <span className="font-bold tabular-nums text-slate-900">
                        {formatAmount(invoice.remainingAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-emerald-100 pt-3">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h5 className="text-xs font-bold text-slate-800">
                      Return History
                    </h5>

                    <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[9px] font-bold text-rose-600">
                      {returnsList.length}
                    </span>
                  </div>

                  <span className="text-[9px] text-slate-400">
                    {invoice.invoiceNumber}
                  </span>
                </div>

                {returnsList.length ? (
                  <div className="overflow-x-auto rounded-lg border border-emerald-100">
                    <table className="w-full min-w-[480px] table-fixed text-left text-[10px]">
                      <colgroup>
                        <col className="w-[20%]" />
                        <col className="w-[19%]" />
                        <col className="w-[27%]" />
                        <col className="w-[14%]" />
                        <col className="w-[20%]" />
                      </colgroup>

                      <thead className="bg-emerald-50/70 text-[9px] font-bold uppercase tracking-wide text-emerald-800">
                        <tr>
                          <th className="px-2.5 py-2">Return No.</th>
                          <th className="px-2.5 py-2">Date</th>
                          <th className="px-2.5 py-2">Product</th>
                          <th className="px-2.5 py-2 text-center">Qty</th>
                          <th className="px-2.5 py-2 text-right">Amount</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-emerald-50">
                        {returnsList.map((ret) =>
                          (ret.returnedItems || []).map((item, index) => (
                            <tr
                              key={`${ret._id}-${item._id || index}`}
                              className="hover:bg-emerald-50/30"
                            >
                              <td className="px-2.5 py-2 font-semibold text-slate-700">
                                {index === 0 ? ret.returnInvoiceNumber : ""}
                              </td>

                              <td className="px-2.5 py-2 text-slate-500">
                                {index === 0 ? formatDate(ret.returnDate) : ""}
                              </td>

                              <td className="px-2.5 py-2">
                                <p className="truncate font-medium text-slate-700">
                                  {item.product?.name || item.productName}
                                </p>
                                <p className="text-[9px] text-slate-400">
                                  {item.product?.sku || ""}
                                </p>
                              </td>

                              <td className="px-2.5 py-2 text-center font-semibold text-rose-600">
                                {item.quantity}
                              </td>

                              <td className="px-2.5 py-2 text-right font-semibold tabular-nums text-slate-700">
                                {index === 0
                                  ? formatAmount(ret.returnAmount)
                                  : "-"}
                              </td>
                            </tr>
                          )),
                        )}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-emerald-200 px-3 py-3 text-center">
                    <p className="text-[10px] text-slate-400">
                      No returns recorded for this invoice.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <InvoiceReturnModal
        isOpen={isReturnModalOpen}
        onClose={() => setIsReturnModalOpen(false)}
        onSubmit={handleReturnSubmit}
        invoice={invoice}
        title={isPurchase ? "Create Purchase Return" : "Create Sale Return"}
        entityType={isPurchase ? "purchases" : "sales"}
      />
    </>
  );
}
