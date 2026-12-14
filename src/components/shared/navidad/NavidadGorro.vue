<template>
  <svg class="gorro" viewBox="0 0 64 48" aria-hidden="true">
    <!-- cuerpo del gorro -->
    <path d="M8 38 C14 18 30 6 46 8 C54 9 58 16 60 26 C54 22 46 22 42 26 C36 30 30 36 28 38 Z" fill="#DE1F27" />
    <path d="M46 8 C54 9 58 16 60 26 C57 24 54 23 51 23 C52 17 50 12 46 8 Z" fill="#B3161D" />
    <!-- borde blanco -->
    <rect x="4" y="34" width="34" height="10" rx="5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1" />
    <!-- pompón -->
    <circle cx="59" cy="29" r="5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1" />
  </svg>
</template>

<style scoped>
.gorro {
  position: absolute;
  top: -0.62em;
  left: -0.32em;
  width: 1.15em;
  height: auto;
  transform: rotate(-14deg);
  pointer-events: none;
  filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.15));
}
</style>
