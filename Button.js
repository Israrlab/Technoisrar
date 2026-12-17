
  function carromRedirect(button, link, duration, event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    /* दोबारा क्लिक रोकें */
    if (button.dataset.clicked === "1") {
      return;
    }
    
    var waitTime = typeof duration === "number" && duration > 0 ? duration : 3000;
    
    button.dataset.clicked = "1";
    button.classList.add("loading");
    
    /* निर्धारित समय (3s या 10s) बाद redirect और bar को 100% पर स्थिर रखें */
    setTimeout(function() {
      button.classList.remove("loading");
      button.classList.add("completed");
      
      if (link && link.trim() !== "") {
        window.location.href = link.trim();
      }
    }, waitTime);
  }
