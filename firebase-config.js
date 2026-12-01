<script type="module">
  import { signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
  import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
  import { auth, db } from "../assets/js/firebase-config.js";

  const notice = document.getElementById("loginNotice");
  const form = document.getElementById("loginForm");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const emailInput = document.getElementById("username") || document.getElementById("email");
    const email = emailInput.value.trim();
    const password = document.getElementById("password").value.trim();

    notice.className = "notice";
    notice.textContent = "Signing in...";

    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const adminSnap = await getDoc(doc(db, "admins", cred.user.uid));

      if (!adminSnap.exists()) {
        await signOut(auth);
        localStorage.removeItem("pawsikat_admin_logged_in");
        notice.className = "notice error";
        notice.textContent = "This account is not authorized as an admin.";
        return;
      }

      localStorage.setItem("pawsikat_admin_logged_in", "true");
      notice.className = "notice success";
      notice.textContent = "Login successful. Redirecting...";
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 600);
    } catch (err) {
      localStorage.removeItem("pawsikat_admin_logged_in");
      notice.className = "notice error";
      notice.textContent = `Login failed (${err.code || "error"}). Check your email, password, or console.`;
      console.error("Admin login error:", err);
    }
  });
</script>