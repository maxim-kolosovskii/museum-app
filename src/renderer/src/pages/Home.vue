<template>
  <div class="home-page">
    
    <div class="content-container">
      <router-link to="/menu" class="btn">НАЧАТЬ</router-link>
    </div>

    <div class="animated-overlay"></div>

  </div>
</template>

<style scoped>
.home-page {
  height: 100vh;
  width: 100vw;
  background-image: url('../assets/img/bg-title.jpg');
  background-size: cover;
  background-position: center;
  overflow: hidden;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  position: relative;
}

.content-container {
  text-align: center;
  position: relative;
  z-index: 2;
}

.btn {
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.9);
  margin-bottom: 7vh;
  text-transform: uppercase;
}

/* --- Анимация --- */
.animated-overlay {
  background-image: url('../assets/img/bg-drot-bottom.webp');
  background-repeat: no-repeat;
  background-size: contain;
  background-size: 100% auto;
  background-position: bottom center;
  width: 100%;
  height: 30vh;
  position: absolute;
  bottom: 5vh;
  left: 0;
  z-index: 1;

  /* Параметры:
     ease-in-out - плавный старт и плавное торможение
     infinite - бесконечный повтор
     alternate - движение туда-обратно (0%->100%->0%)
  */
  animation: floatAnimation 10s ease-in-out infinite alternate;
}

@keyframes floatAnimation {
  0% {
    transform: translateY(0);
  }
  100% {
    transform: translateY(-70px);
  }
}
</style>