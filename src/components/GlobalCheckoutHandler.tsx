import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAppDispatch } from "../store/hooks";
import { fetchUserInfo } from "../store/slices/userSlice";
import { PaymentSuccessDialog } from "./PaymentSuccessDialog";
import { PaymentFailedDialog } from "./PaymentFailedDialog";
import { queryClient } from "../lib/react-query";

/**
 * Global handler for ?checkout=success | failed | cancel
 * Works on any route in the application. Refetches auth and billing data the same way for success and failure.
 * Removes checkout param without refreshing and without redirecting to home — stays on current path.
 */
export function GlobalCheckoutHandler() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [showPaymentSuccessDialog, setShowPaymentSuccessDialog] = useState(false);
  const [showPaymentFailedDialog, setShowPaymentFailedDialog] = useState(false);
  const [paymentFailedVariant, setPaymentFailedVariant] = useState<"failed" | "cancel">("failed");
  const dispatch = useAppDispatch();

  const clearCheckoutParam = () => {
    const pathname = window.location.pathname;
    const next = new URLSearchParams(window.location.search);
    next.delete("checkout");
    const search = next.toString();
    navigate(
      { pathname, search: search ? `?${search}` : "" },
      { replace: true }
    );
  };

  useEffect(() => {
    const checkoutStatus = searchParams.get("checkout");

    if (checkoutStatus === "success") {
      setShowPaymentSuccessDialog(true);
      dispatch(fetchUserInfo());
      queryClient.invalidateQueries({ queryKey: ["billing-overview"] });
      queryClient.invalidateQueries({ queryKey: ["billing-capabilities"] });
      queryClient.invalidateQueries({ queryKey: ["billing-subscriptions"] });
      setTimeout(clearCheckoutParam, 3000);
    } else if (checkoutStatus === "failed" || checkoutStatus === "cancel") {
      setPaymentFailedVariant(checkoutStatus === "cancel" ? "cancel" : "failed");
      setShowPaymentFailedDialog(true);
      dispatch(fetchUserInfo());
      queryClient.invalidateQueries({ queryKey: ["billing-overview"] });
      queryClient.invalidateQueries({ queryKey: ["billing-capabilities"] });
      queryClient.invalidateQueries({ queryKey: ["billing-subscriptions"] });
      setTimeout(clearCheckoutParam, 500);
    }
  }, [searchParams, dispatch]);

  return (
    <>
      <PaymentSuccessDialog
        isOpen={showPaymentSuccessDialog}
        onClose={() => setShowPaymentSuccessDialog(false)}
      />
      <PaymentFailedDialog
        isOpen={showPaymentFailedDialog}
        onClose={() => setShowPaymentFailedDialog(false)}
        variant={paymentFailedVariant}
      />
    </>
  );
}
