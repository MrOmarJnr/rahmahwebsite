/* ====================================== */
/* DONATION PAYMENT SCRIPT - donate.js */
/* ====================================== */

let selectedAmount = 50;

const amountButtons = document.querySelectorAll(".amount-btn");
const customAmountWrap = document.getElementById("customAmountWrap");
const customAmountInput = document.getElementById("customAmount");
const donationForm = document.getElementById("donationForm");
const payButton = document.getElementById("payButton");

amountButtons.forEach((button) => {
  button.addEventListener("click", () => {
    amountButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    const amount = button.getAttribute("data-amount");

    if (amount === "custom") {
      selectedAmount = "custom";
      customAmountWrap.style.display = "block";
      customAmountInput.focus();
    } else {
      selectedAmount = Number(amount);
      customAmountWrap.style.display = "none";
      customAmountInput.value = "";
    }
  });
});

donationForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const fullName = document.getElementById("fullName").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const purpose = document.getElementById("purpose").value.trim();
  const message = document.getElementById("message").value.trim();

  let finalAmount = selectedAmount;

  if (selectedAmount === "custom") {
    finalAmount = Number(customAmountInput.value);
  }

  if (!fullName || !email || !phone || !purpose) {
    alert("Please fill all required fields.");
    return;
  }

  if (!finalAmount || finalAmount <= 0) {
    alert("Please select or enter a valid donation amount.");
    return;
  }

  const originalButtonText = payButton.textContent;
  payButton.disabled = true;
  payButton.textContent = "Processing...";

  try {
    const response = await fetch("api/initialize-payment.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: fullName,
        email: email,
        phone: phone,
        purpose: purpose,
        message: message,
        amount: finalAmount,
      }),
    });

    const data = await response.json();

    if (data.status === true && data.payment_url) {
      window.location.href = data.payment_url;
      return;
    }

    alert(data.message || "Unable to initialize payment. Please try again.");
  } catch (error) {
    console.error(error);
    alert("Network error. Please check your connection and try again.");
  } finally {
    payButton.disabled = false;
    payButton.textContent = originalButtonText;
  }
});
