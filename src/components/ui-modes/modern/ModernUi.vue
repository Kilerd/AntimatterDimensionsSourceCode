<script>
import { stylesheetUrl } from "@/env";

import BigCrunchButton from "../BigCrunchButton";
import HeaderBlackHole from "../HeaderBlackHole";
import HeaderChallengeDisplay from "../HeaderChallengeDisplay";
import HeaderChallengeEffects from "../HeaderChallengeEffects";
import HeaderPrestigeGroup from "../HeaderPrestigeGroup";
import NewsTicker from "../NewsTicker";

import GameSpeedDisplay from "@/components/GameSpeedDisplay";


export default {
  name: "ModernUi",
  components: {
    BigCrunchButton,
    HeaderChallengeDisplay,
    HeaderChallengeEffects,
    NewsTicker,
    HeaderBlackHole,
    HeaderPrestigeGroup,
    GameSpeedDisplay,
  },
  data() {
    return {
      bigCrunch: false,
      hasReality: false,
      newGameKey: "",
      showDetails: false,
    };
  },
  computed: {
    stylesUrl: () => stylesheetUrl("new-ui-styles"),
    news() {
      return this.$viewModel.news;
    },
    isMobile() {
      return this.$viewModel.isMobile;
    },
    // Tabs other than the dimensions don't need production details on small screens
    headerClass() {
      return { "l-mobile-compact-header": this.isMobile && this.$viewModel.tab !== "dimensions" };
    },
    // The controls for black holes take up a lot of space on small screens, so they are only shown on demand
    hasDetailsToggle() {
      return this.isMobile && this.hasReality;
    },
    detailsVisible() {
      return !this.hasDetailsToggle || this.showDetails;
    },
    topMargin() {
      return this.$viewModel.news ? "" : "margin-top: 3.9rem";
    }
  },
  methods: {
    update() {
      const crunchButtonVisible = !player.break && Player.canCrunch;
      this.bigCrunch = crunchButtonVisible && Time.bestInfinityRealTime.totalMinutes > 1;
      this.hasReality = PlayerProgress.realityUnlocked();
      // This only exists to force a key-swap after pressing the button to start a new game; the news ticker can break
      // if it isn't redrawn
      this.newGameKey = Pelle.isDoomed;
    },
    handleClick() {
      if (PlayerProgress.infinityUnlocked()) manualBigCrunchResetRequest();
      else Modal.bigCrunch.show();
    }
  },
};
</script>

<template>
  <div id="page">
    <link
      rel="stylesheet"
      type="text/css"
      :href="stylesUrl"
    >
    <div
      :key="newGameKey"
      class="game-container"
      :style="topMargin"
    >
      <NewsTicker
        v-if="news"
      />
      <BigCrunchButton />
      <div
        v-if="!bigCrunch"
        class="tab-container"
      >
        <HeaderPrestigeGroup :class="headerClass" />
        <div class="information-header">
          <HeaderChallengeDisplay />
          <HeaderChallengeEffects />
          <GameSpeedDisplay v-if="hasReality" />
          <button
            v-if="hasDetailsToggle"
            class="c-mobile-details-toggle"
            @click="showDetails = !showDetails"
          >
            {{ showDetails ? "Hide Black Holes ▲" : "Black Holes ▼" }}
          </button>
          <br v-else-if="hasReality">
          <HeaderBlackHole v-if="detailsVisible" />
        </div>
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>
