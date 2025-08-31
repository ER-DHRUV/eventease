      // Enhanced form interactions
      const inputs = document.querySelectorAll("input, textarea, select");
      const form = document.querySelector("form");
      const submitBtn = document.querySelector(".submit-btn");

      // File input functionality
      const fileInput = document.getElementById("eventimage");
      const fileLabel = document.querySelector(".file-input-label");
      const originalText = fileLabel.textContent;

      fileInput.addEventListener("change", function () {
        if (this.files && this.files[0]) {
          fileLabel.textContent = this.files[0].name;
          fileLabel.style.color = "#48bb78";
          fileLabel.style.borderColor = "#48bb78";
        } else {
          fileLabel.textContent = originalText;
          fileLabel.style.color = "#4a5568";
          fileLabel.style.borderColor = "#cbd5e0";
        }
      });

      // Enhanced input animations
      inputs.forEach((input) => {
        input.addEventListener("focus", function () {
          this.parentNode.classList.add("focused");

          // Add subtle animation to label
          const label = this.closest(".form-group").querySelector("label");
          if (label) {
            label.style.transform = "translateY(-2px)";
            label.style.color = "#667eea";
          }
        });

        input.addEventListener("blur", function () {
          this.parentNode.classList.remove("focused");

          // Reset label
          const label = this.closest(".form-group").querySelector("label");
          if (label) {
            label.style.transform = "translateY(0)";
            label.style.color = "#4a5568";
          }
        });

        // Add typing effect
        input.addEventListener("input", function () {
          if (this.value) {
            this.style.background = "#f8faff";
          } else {
            this.style.background = "#ffffff";
          }
        });
      });

      // Form submission animation
      form.addEventListener("submit", function (e) {
        submitBtn.style.transform = "scale(0.95)";
        submitBtn.textContent = "Creating Event...";

        // Add success animation to form container
        document
          .querySelector(".form-container")
          .classList.add("success-animation");

        setTimeout(() => {
          submitBtn.style.transform = "scale(1)";
        }, 150);
      });

      // Add stagger animation to form groups
      const formGroups = document.querySelectorAll(".form-group");
      formGroups.forEach((group, index) => {
        group.style.opacity = "0";
        group.style.transform = "translateY(20px)";

        setTimeout(() => {
          group.style.transition = "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)";
          group.style.opacity = "1";
          group.style.transform = "translateY(0)";
        }, index * 100 + 200);
      });

      // Set minimum date to today
      const today = new Date().toISOString().split("T")[0];
      document.getElementById("eventdate").setAttribute("min", today);

      // Add hover effects for better interactivity
      inputs.forEach((input) => {
        input.addEventListener("mouseenter", function () {
          if (!this.matches(":focus")) {
            this.style.borderColor = "#a0aec0";
          }
        });

        input.addEventListener("mouseleave", function () {
          if (!this.matches(":focus")) {
            this.style.borderColor = "#e2e8f0";
          }
        });
      });