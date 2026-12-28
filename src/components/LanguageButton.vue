<script>
import { currentLanguage, LANGUAGES, setLanguage } from "@/i18n";

import OptionsButton from "@/components/OptionsButton";

export default {
  name: "LanguageButton",
  components: {
    OptionsButton
  },
  computed: {
    // Written in both languages on purpose, so that it can be found again after switching to the wrong one
    label() {
      const other = LANGUAGES.find(l => l.code !== currentLanguage);
      const current = LANGUAGES.find(l => l.code === currentLanguage);
      return `语言 / Language: ${current.name} ➜ ${other.name}`;
    }
  },
  methods: {
    switchLanguage() {
      GameStorage.save();
      setLanguage(LANGUAGES.find(l => l.code !== currentLanguage).code);
    }
  }
};
</script>

<template>
  <OptionsButton
    class="o-primary-btn--option c-language-button"
    @click="switchLanguage"
  >
    {{ label }}
  </OptionsButton>
</template>

<style scoped>
.c-language-button {
  width: auto;
  min-width: 22rem;
}
</style>
