<script>
/** Thumb-reachable versions of the most used Antimatter Dimension actions */
export default {
  name: "MobileQuickActions",
  data() {
    return {
      buyUntil10: true,
      isContinuumActive: false,
      tickspeedVisible: false,
      tickspeedAffordable: false,
      canBoost: false,
      canGalaxy: false,
      galaxyVisible: false,
      canCrunch: false,
    };
  },
  computed: {
    buyModeText() {
      if (this.isContinuumActive) return "Continuum";
      return this.buyUntil10 ? "Until 10" : "Buy 1";
    }
  },
  methods: {
    update() {
      this.buyUntil10 = player.buyUntil10;
      this.isContinuumActive = Laitela.continuumActive;
      this.tickspeedVisible = Tickspeed.isUnlocked && !this.isContinuumActive;
      this.tickspeedAffordable = Tickspeed.isAvailableForPurchase && Tickspeed.isAffordable;
      this.canBoost = DimBoost.requirement.isSatisfied && DimBoost.canBeBought;
      this.galaxyVisible = player.galaxies > 0 || PlayerProgress.infinityUnlocked() || DimBoost.totalBoosts >= 4;
      this.canGalaxy = Galaxy.requirement.isSatisfied && Galaxy.canBeBought;
      this.canCrunch = Player.canCrunch;
    },
    toggleBuyMode() {
      if (!Laitela.continuumUnlocked) {
        player.buyUntil10 = !player.buyUntil10;
        return;
      }
      // "Continuum" => "Until 10" => "Buy 1" => "Continuum"
      if (Laitela.continuumActive) {
        Laitela.setContinuum(false);
        player.buyUntil10 = true;
      } else if (player.buyUntil10) {
        player.buyUntil10 = false;
      } else {
        if (ImaginaryUpgrade(21).isLockingMechanics && player.auto.disableContinuum) {
          ImaginaryUpgrade(21).tryShowWarningModal();
          return;
        }
        Laitela.setContinuum(true);
      }
    },
    maxAll() {
      maxAll();
    },
    buyTickspeed() {
      buyMaxTickSpeed();
    },
    boost() {
      if (this.canBoost) manualRequestDimensionBoost(true);
    },
    galaxy() {
      if (this.canGalaxy) manualRequestGalaxyReset(true);
    },
    crunch() {
      if (PlayerProgress.infinityUnlocked()) manualBigCrunchResetRequest();
      else Modal.bigCrunch.show();
    }
  }
};
</script>

<template>
  <div class="c-mobile-actions">
    <button
      class="c-mobile-actions__button"
      @click="toggleBuyMode"
    >
      {{ buyModeText }}
    </button>
    <button
      v-if="tickspeedVisible"
      class="c-mobile-actions__button"
      :class="{ 'c-mobile-actions__button--ready': tickspeedAffordable }"
      @click="buyTickspeed"
    >
      Tickspeed
    </button>
    <button
      class="c-mobile-actions__button"
      :class="{ 'c-mobile-actions__button--ready': canBoost }"
      @click="boost"
    >
      Boost
    </button>
    <button
      v-if="galaxyVisible"
      class="c-mobile-actions__button"
      :class="{ 'c-mobile-actions__button--ready': canGalaxy }"
      @click="galaxy"
    >
      Galaxy
    </button>
    <button
      v-if="canCrunch"
      class="c-mobile-actions__button c-mobile-actions__button--crunch"
      @click="crunch"
    >
      Crunch
    </button>
    <button
      class="c-mobile-actions__button c-mobile-actions__button--primary"
      @click="maxAll"
    >
      Max All
    </button>
  </div>
</template>

<style scoped>
.c-mobile-actions {
  display: flex;
  gap: 6px;
  padding: 6px 8px;
}

.c-mobile-actions .c-mobile-actions__button {
  overflow: hidden;
  flex: 1 1 0;
  min-width: 0;
  height: 46px;
  font-family: inherit;
  font-size: 12px;
  font-weight: bold;
  line-height: 1.2;
  color: var(--color-text);
  background: rgba(128, 128, 128, 18%);
  border: 1px solid rgba(128, 128, 128, 50%);
  border-radius: 8px;
  padding: 0 2px;
  touch-action: manipulation;
}

.c-mobile-actions .c-mobile-actions__button--ready {
  color: white;
  background: var(--color-good-dark);
  border-color: var(--color-good);
}

.c-mobile-actions .c-mobile-actions__button--crunch {
  color: black;
  background: var(--color-infinity);
  border-color: var(--color-infinity);
}

.c-mobile-actions .c-mobile-actions__button--primary {
  flex-grow: 1.4;
  font-size: 14px;
  border-color: var(--color-good);
}
</style>
