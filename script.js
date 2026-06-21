(function(){
  'use strict';

  var header = document.getElementById('header');
  var navToggle = document.getElementById('navToggle');
  var navList = document.querySelector('.nav__list');

  // ===== MOBILE NAV =====
  if(navToggle && navList){
    navToggle.addEventListener('click',function(){
      navToggle.classList.toggle('active');
      navList.classList.toggle('open');
    });
    document.querySelectorAll('.nav__link').forEach(function(l){
      l.addEventListener('click',function(){
        navToggle.classList.remove('active');
        navList.classList.remove('open');
      });
    });
  }

  // ===== HEADER ON SCROLL =====
  window.addEventListener('scroll',function(){
    if(window.pageYOffset>60){
      header.style.background='rgba(26,42,74,0.98)';
      header.style.borderBottomColor='rgba(255,255,255,0.1)';
    }else{
      header.style.background='rgba(26,42,74,0.95)';
      header.style.borderBottomColor='rgba(255,255,255,0.06)';
    }
  });

  // ===== ANIMATED COUNTERS =====
  function animateCounters(){
    document.querySelectorAll('[data-count]').forEach(function(el){
      var target = parseInt(el.getAttribute('data-count'),10);
      var current = 0;
      var increment = Math.ceil(target/60);
      var timer = setInterval(function(){
        current += increment;
        if(current >= target){
          el.textContent = target;
          clearInterval(timer);
        }else{
          el.textContent = current;
        }
      },25);
    });
  }

  var statsSection = document.querySelector('.stats');
  var countersTriggered = false;
  if(statsSection && 'IntersectionObserver' in window){
    var observer = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting && !countersTriggered){
          countersTriggered = true;
          animateCounters();
          observer.unobserve(entry.target);
        }
      });
    },{threshold:0.3});
    observer.observe(statsSection);
  }else if(statsSection){
    animateCounters();
  }

  // ===== PORTFOLIO FILTER =====
  var filterBtns = document.querySelectorAll('.portfolio__filter');
  var portfolioItems = document.querySelectorAll('.portfolio__item');
  if(filterBtns.length){
    filterBtns.forEach(function(btn){
      btn.addEventListener('click',function(){
        filterBtns.forEach(function(b){b.classList.remove('active');});
        this.classList.add('active');
        var filter = this.getAttribute('data-filter');
        portfolioItems.forEach(function(item){
          if(filter==='all' || item.getAttribute('data-category')===filter){
            item.style.display='block';
          }else{
            item.style.display='none';
          }
        });
      });
    });
  }

  // ===== TESTIMONIALS CAROUSEL =====
  var track = document.getElementById('testimonialsTrack');
  var dotsContainer = document.getElementById('testDots');
  var prevBtn = document.getElementById('testPrev');
  var nextBtn = document.getElementById('testNext');
  var slides = track ? track.querySelectorAll('.testimonial__card') : [];
  if(track && slides.length>0){
    var currentSlide = 0;
    var slidesCount = slides.length;
    var autoplayTimer = null;

    for(var i=0;i<slidesCount;i++){
      var dot = document.createElement('button');
      dot.className = 'testimonials__dot' + (i===0?' active':'');
      dot.setAttribute('aria-label','Ir al testimonio '+(i+1));
      dot.addEventListener('click',function(idx){return function(){goToSlide(idx);};}(i));
      dotsContainer.appendChild(dot);
    }

    function goToSlide(index){
      currentSlide = index;
      track.style.transform = 'translateX(-'+(currentSlide*100)+'%)';
      document.querySelectorAll('.testimonials__dot').forEach(function(d,i){
        d.classList.toggle('active',i===currentSlide);
      });
      resetAutoplay();
    }

    function nextSlide(){goToSlide((currentSlide+1)%slidesCount);}
    function prevSlide(){goToSlide((currentSlide-1+slidesCount)%slidesCount);}

    function resetAutoplay(){
      if(autoplayTimer) clearInterval(autoplayTimer);
      autoplayTimer = setInterval(nextSlide,5000);
    }

    if(prevBtn) prevBtn.addEventListener('click',prevSlide);
    if(nextBtn) nextBtn.addEventListener('click',nextSlide);

    resetAutoplay();

    var slider = document.getElementById('testimonialsSlider');
    if(slider){
      slider.addEventListener('mouseenter',function(){if(autoplayTimer)clearInterval(autoplayTimer);});
      slider.addEventListener('mouseleave',resetAutoplay);
    }
  }

  // ===== FORM VALIDATION =====
  var form = document.getElementById('contactForm');
  if(form){
    var nameInput = document.getElementById('name');
    var emailInput = document.getElementById('email');
    var messageInput = document.getElementById('message');
    var nameError = document.getElementById('nameError');
    var emailError = document.getElementById('emailError');
    var messageError = document.getElementById('messageError');
    var formSuccess = document.getElementById('formSuccess');

    function validateName(){
      var v = nameInput.value.trim();
      if(v.length<3){
        nameError.textContent = 'Ingrese su nombre completo (min. 3 caracteres).';
        nameInput.classList.add('error');
        return false;
      }
      nameError.textContent = '';
      nameInput.classList.remove('error');
      return true;
    }

    function validateEmail(){
      var v = emailInput.value.trim();
      var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if(!re.test(v)){
        emailError.textContent = 'Ingrese un correo electronico valido.';
        emailInput.classList.add('error');
        return false;
      }
      emailError.textContent = '';
      emailInput.classList.remove('error');
      return true;
    }

    function validateMessage(){
      var v = messageInput.value.trim();
      if(v.length<10){
        messageError.textContent = 'El mensaje debe tener al menos 10 caracteres.';
        messageInput.classList.add('error');
        return false;
      }
      messageError.textContent = '';
      messageInput.classList.remove('error');
      return true;
    }

    if(nameInput) nameInput.addEventListener('blur',validateName);
    if(emailInput) emailInput.addEventListener('blur',validateEmail);
    if(messageInput) messageInput.addEventListener('blur',validateMessage);

    form.addEventListener('submit',function(e){
      e.preventDefault();
      var n = validateName();
      var em = validateEmail();
      var m = validateMessage();
      if(!n || !em || !m){
        if(formSuccess) formSuccess.classList.remove('visible');
        return;
      }
      var submitBtn = form.querySelector('.btn--submit');
      submitBtn.textContent = 'Enviando...';
      submitBtn.disabled = true;
      var formData = new FormData(form);
      var action = form.getAttribute('action');
      fetch(action, { method: 'POST', body: formData, headers: { 'Accept': 'application/json' } })
        .then(function(res){
          if(res.ok){
            if(formSuccess) formSuccess.classList.add('visible');
            form.reset();
          }else{
            return res.json().then(function(data){
              throw new Error(data.error || 'Error al enviar el formulario.');
            });
          }
        })
        .catch(function(err){
          alert('Ocurrio un error: ' + err.message + '. Intentelo nuevamente.');
        })
        .finally(function(){
          submitBtn.textContent = 'Enviar mensaje';
          submitBtn.disabled = false;
        });
    });
  }

})();
