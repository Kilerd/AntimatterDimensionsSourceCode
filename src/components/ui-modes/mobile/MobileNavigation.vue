<script>
import MobileQuickActions from "./MobileQuickActions";

const ICONS = {
  dimensions: "fa-cubes",
  automation: "fa-robot",
  challenges: "fa-flag-checkered",
  infinity: "fa-infinity",
  eternity: "fa-hourglass-half",
  reality: "fa-gem",
  celestials: "fa-meteor",
  achievements: "fa-trophy",
  statistics: "fa-chart-bar",
  options: "fa-cog",
  shop: "fa-store",
};

// Tabs which get their own slot first; everything else is reached through the drawer
const PRIORITY = ["dimensions", "infinity", "eternity", "reality", "celestials", "automation", "challenges",
  "achievements", "options", "statistics", "shop"];
const SLOTS = 5;

/** Bottom navigation for small screens: quick actions, subtabs, main tabs, and a drawer with everything */
export default {
  name: "MobileNavigation",
  components: {
    MobileQuickActions
  },
  data() {
    return {
      isDrawerOpen: false,
      tabs: [],
      signature: "",
    };
  },
  computed: {
    currentTab() {
      return this.tabs.find(t => t.key === this.$viewModel.tab);
    },
    subtabs() {
      return this.currentTab ? this.currentTab.subtabs : [];
    },
    mainTabs() {
      const sorted = PRIORITY.map(key => this.tabs.find(t => t.key === key)).filter(t => t);
      const shown = sorted.length <= SLOTS ? sorted : sorted.slice(0, SLOTS - 1);
      return this.tabs.filter(t => shown.includes(t));
    },
    hasDrawer() {
      return this.tabs.length > SLOTS;
    },
    isCurrentInDrawer() {
      return this.hasDrawer && this.currentTab !== undefined && !this.mainTabs.includes(this.currentTab);
    },
    drawerNotification() {
      return this.tabs.some(t => t.hasNotification && !this.mainTabs.includes(t));
    },
    showQuickActions() {
      return this.$viewModel.tab === "dimensions" && this.$viewModel.subtab === "antimatter" && !this.isDrawerOpen;
    }
  },
  watch: {
    "$viewModel.subtab"() {
      this.isDrawerOpen = false;
      this.$nextTick(this.revealActiveSubtab);
    },
    "$viewModel.tab"() {
      this.$nextTick(this.revealActiveSubtab);
    },
    showQuickActions: {
      immediate: true,
      handler(value) {
        document.documentElement.classList.toggle("has-quick-actions", value);
      }
    }
  },
  methods: {
    update() {
      const tabs = Tabs.newUI.filter(t => t.isAvailable && !t.isHidden).map(tab => ({
        key: tab.key,
        name: tab.name,
        icon: ICONS[tab.key],
        uiClass: tab.config.UIClass,
        hasNotification: tab.hasNotification,
        subtabs: tab.subtabs.filter(s => s.isAvailable).map(s => ({
          key: s.key,
          name: s.name,
          symbol: s.symbol,
          hasNotification: s.hasNotification,
        }))
      }));
      // Rendering the navigation is only needed when something about it changed
      const signature = JSON.stringify(tabs);
      if (signature === this.signature) return;
      this.signature = signature;
      this.tabs = tabs;
    },
    openTab(key) {
      this.isDrawerOpen = false;
      // Showing an open tab again would cycle through its subtabs, which is confusing on a touchscreen
      if (this.$viewModel.tab === key) this.scrollToTop();
      else Tab[key].show(true);
    },
    openSubtab(tabKey, subtabKey) {
      this.isDrawerOpen = false;
      Tab[tabKey][subtabKey].show(true);
      this.scrollToTop();
    },
    scrollToTop() {
      const container = document.querySelector(".c-game-ui");
      if (container) container.scrollTop = 0;
    },
    toggleDrawer() {
      this.isDrawerOpen = !this.isDrawerOpen;
    },
    revealActiveSubtab() {
      const strip = this.$refs.strip;
      const active = strip && strip.querySelector(".c-mobile-nav__chip--active");
      if (active) strip.scrollLeft = active.offsetLeft - (strip.clientWidth - active.clientWidth) / 2;
    }
  }
};
</script>

<template>
  <div class="c-mobile-nav">
    <div
      v-if="isDrawerOpen"
      class="c-mobile-nav__backdrop"
      @click="toggleDrawer"
    />
    <div
      v-if="isDrawerOpen"
      class="c-mobile-nav__drawer"
    >
      <div
        v-for="tab in tabs"
        :key="tab.key"
        class="c-mobile-nav__section"
      >
        <div class="c-mobile-nav__section-title">
          <i
            class="fas"
            :class="tab.icon"
          /> {{ tab.name }}
        </div>
        <div class="c-mobile-nav__section-items">
          <button
            v-for="subtab in tab.subtabs"
            :key="subtab.key"
            class="c-mobile-nav__chip"
            :class="{ 'c-mobile-nav__chip--active': tab.key === $viewModel.tab && subtab.key === $viewModel.subtab }"
            @click="openSubtab(tab.key, subtab.key)"
          >
            {{ subtab.name }}
            <i
              v-if="subtab.hasNotification"
              class="c-mobile-nav__dot"
            />
          </button>
        </div>
      </div>
    </div>
    <div class="c-mobile-nav__bars">
      <MobileQuickActions v-if="showQuickActions" />
      <div
        v-if="subtabs.length > 1"
        ref="strip"
        class="c-mobile-nav__strip"
      >
        <button
          v-for="subtab in subtabs"
          :key="subtab.key"
          class="c-mobile-nav__chip"
          :class="{ 'c-mobile-nav__chip--active': subtab.key === $viewModel.subtab }"
          @click="openSubtab($viewModel.tab, subtab.key)"
        >
          <span
            class="c-mobile-nav__symbol"
            v-html="subtab.symbol"
          />
          {{ subtab.name }}
          <i
            v-if="subtab.hasNotification"
            class="c-mobile-nav__dot"
          />
        </button>
      </div>
      <div class="c-mobile-nav__tabs">
        <button
          v-for="tab in mainTabs"
          :key="tab.key"
          class="c-mobile-nav__tab"
          :class="[tab.uiClass, { 'c-mobile-nav__tab--active': tab.key === $viewModel.tab && !isDrawerOpen }]"
          @click="openTab(tab.key)"
        >
          <i
            class="fas"
            :class="tab.icon"
          />
          <span>{{ tab.name }}</span>
          <i
            v-if="tab.hasNotification"
            class="c-mobile-nav__dot"
          />
        </button>
        <button
          v-if="hasDrawer"
          class="c-mobile-nav__tab"
          :class="{ 'c-mobile-nav__tab--active': isDrawerOpen || isCurrentInDrawer }"
          @click="toggleDrawer"
        >
          <i
            class="fas"
            :class="isCurrentInDrawer ? currentTab.icon : 'fa-th-large'"
          />
          <span>{{ isCurrentInDrawer ? currentTab.name : "More" }}</span>
          <i
            v-if="drawerNotification"
            class="c-mobile-nav__dot"
          />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.c-mobile-nav {
  width: 100%;
  position: absolute;
  bottom: 0;
  left: 0;
  z-index: 5;
  -webkit-user-select: none;
  user-select: none;
}

.c-mobile-nav button {
  font-family: inherit;
  color: var(--color-text);
  background: none;
  border: none;
  touch-action: manipulation;
  cursor: pointer;
}

.c-mobile-nav__bars {
  position: relative;
  z-index: 2;
  background-color: var(--color-base);
  border-top: 1px solid var(--color-accent);
  padding-bottom: env(safe-area-inset-bottom);
  pointer-events: auto;
}

.c-mobile-nav__strip {
  display: flex;
  overflow-x: auto;
  position: relative;
  scrollbar-width: none;
  gap: 6px;
  padding: 0 8px;
}

.c-mobile-nav__strip::-webkit-scrollbar {
  display: none;
}

.c-mobile-nav .c-mobile-nav__chip {
  flex: 0 0 auto;
  min-height: 44px;
  position: relative;
  font-size: 13px;
  white-space: nowrap;
  border-bottom: 3px solid transparent;
  padding: 0 10px;
}

.c-mobile-nav .c-mobile-nav__chip--active {
  font-weight: bold;
  border-bottom-color: var(--color-accent);
}

.c-mobile-nav__symbol {
  font-size: 14px;
  opacity: 0.8;
}

.c-mobile-nav__tabs {
  display: flex;
  height: 54px;
  border-top: 1px solid rgba(128, 128, 128, 35%);
}

.c-mobile-nav .c-mobile-nav__tab {
  display: flex;
  overflow: hidden;
  flex: 1 1 0;
  flex-direction: column;
  min-width: 0;
  position: relative;
  justify-content: center;
  align-items: center;
  font-size: 11px;
  opacity: 0.65;
  gap: 4px;
  padding: 0 2px;
}

.c-mobile-nav__tab .fas {
  font-size: 19px;
}

.c-mobile-nav__tab span {
  overflow: hidden;
  max-width: 100%;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.c-mobile-nav .c-mobile-nav__tab--active {
  font-weight: bold;
  color: var(--color-accent);
  opacity: 1;
}

.c-mobile-nav__dot {
  width: 8px;
  height: 8px;
  position: absolute;
  top: 6px;
  right: 4px;
  background: var(--color-notification, yellow);
  border-radius: 50%;
}

.c-mobile-nav__tab .c-mobile-nav__dot {
  right: calc(50% - 18px);
}

.c-mobile-nav__backdrop {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background: rgba(0, 0, 0, 55%);
  pointer-events: auto;
}

.c-mobile-nav__drawer {
  overflow-y: auto;
  box-sizing: border-box;
  width: 100%;
  max-height: 65vh;
  position: relative;
  z-index: 1;
  text-align: left;
  color: var(--color-text);
  background-color: var(--color-base);
  border-top: 1px solid var(--color-accent);
  border-radius: 14px 14px 0 0;
  padding: 10px 12px;
  pointer-events: auto;
  overscroll-behavior: contain;
}

.c-mobile-nav__section-title {
  font-size: 12px;
  opacity: 0.7;
  margin: 8px 0 4px;
}

.c-mobile-nav__section-items {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  gap: 8px;
}

.c-mobile-nav .c-mobile-nav__section-items .c-mobile-nav__chip {
  white-space: normal;
  background: rgba(128, 128, 128, 18%);
  border: 1px solid transparent;
  border-radius: 8px;
  padding: 4px 6px;
}

.c-mobile-nav .c-mobile-nav__section-items .c-mobile-nav__chip--active {
  border-color: var(--color-accent);
}
</style>
