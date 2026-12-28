<script>
/** Always visible resource bar for small screens */
export default {
  name: "MobileTopBar",
  data() {
    return {
      antimatter: new Decimal(0),
      antimatterPerSec: new Decimal(0),
      showIP: false,
      infinityPoints: new Decimal(0),
      showEP: false,
      eternityPoints: new Decimal(0),
      showRM: false,
      realityMachines: "",
      hasTutorial: false,
    };
  },
  methods: {
    update() {
      this.antimatter.copyFrom(Currency.antimatter);
      this.antimatterPerSec.copyFrom(Currency.antimatter.productionPerSecond);
      this.showIP = player.break || PlayerProgress.infinityUnlocked();
      if (this.showIP) this.infinityPoints.copyFrom(Currency.infinityPoints.value.floor());
      this.showEP = PlayerProgress.eternityUnlocked();
      if (this.showEP) this.eternityPoints.copyFrom(Currency.eternityPoints.value.floor());
      this.showRM = PlayerProgress.realityUnlocked();
      if (this.showRM) {
        this.realityMachines = formatMachines(Currency.realityMachines.value, Currency.imaginaryMachines.value);
      }
      this.hasTutorial = Tutorial.emphasizeH2P();
    },
    showH2P() {
      Modal.h2p.show();
    },
    showInfo() {
      Modal.information.show();
    }
  }
};
</script>

<template>
  <div class="c-mobile-top-bar">
    <div class="c-mobile-top-bar__main">
      <div class="c-mobile-top-bar__antimatter">
        <span class="c-game-header__antimatter">{{ format(antimatter, 2, 1) }}</span>
        <span class="c-mobile-top-bar__unit">AM</span>
      </div>
      <div class="c-mobile-top-bar__rate">
        +{{ format(antimatterPerSec, 2) }} /s
      </div>
    </div>
    <div class="c-mobile-top-bar__currencies">
      <span
        v-if="showIP"
        class="c-game-header__ip-amount"
      >{{ format(infinityPoints, 2) }} IP</span>
      <span
        v-if="showEP"
        class="c-game-header__ep-amount"
      >{{ format(eternityPoints, 2) }} EP</span>
      <span
        v-if="showRM"
        class="c-mobile-top-bar__rm"
      >{{ realityMachines }} RM</span>
    </div>
    <button
      class="c-mobile-top-bar__button"
      :class="{ 'tutorial--glow': hasTutorial }"
      aria-label="How to Play"
      @click="showH2P"
    >
      ?
    </button>
    <button
      class="c-mobile-top-bar__button"
      aria-label="Information"
      @click="showInfo"
    >
      i
    </button>
  </div>
</template>

<style scoped>
.c-mobile-top-bar {
  display: flex;
  box-sizing: border-box;
  width: 100%;
  height: calc(var(--mobile-top-bar) + env(safe-area-inset-top));
  position: absolute;
  top: 0;
  left: 0;
  z-index: 5;
  align-items: center;
  text-align: left;
  color: var(--color-text);
  background-color: var(--color-base);
  border-bottom: 1px solid var(--color-accent);
  padding: env(safe-area-inset-top) calc(4px + env(safe-area-inset-right)) 0 calc(12px + env(safe-area-inset-left));
  pointer-events: auto;
}

.c-mobile-top-bar__main {
  overflow: hidden;
  flex: 1 1 auto;
  min-width: 0;
  line-height: 1.2;
  white-space: nowrap;
}

.c-mobile-top-bar__antimatter .c-game-header__antimatter {
  font-size: clamp(15px, 5.1vw, 20px);
  font-weight: bold;
}

.c-mobile-top-bar__unit,
.c-mobile-top-bar__rate {
  font-size: 11px;
  opacity: 0.75;
}

.c-mobile-top-bar__currencies {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  font-size: 11px;
  font-weight: bold;
  line-height: 1.3;
  white-space: nowrap;
  padding: 0 4px;
}

.c-mobile-top-bar__rm {
  color: var(--color-reality);
}

.c-mobile-top-bar__button {
  flex: 0 0 auto;
  width: 40px;
  height: 44px;
  font-family: inherit;
  font-size: 18px;
  font-weight: bold;
  color: var(--color-text);
  background: none;
  border: none;
  padding: 0;
}
</style>
