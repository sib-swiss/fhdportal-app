<template>
  <div class="UserManual">
    <v-sheet min-height="70vh" rounded="lg">
    <v-container fluid class="maxWidth">
    <v-card>
    <v-card-text>
      <div class="github-markdown-body">
        <UserManualContent />
      </div>
        
    </v-card-text>

    </v-card>
  </v-container>
    </v-sheet>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import UserManualContent from '@/assets/documentation/UserManual.md'
export default defineComponent({
  name: 'Teams',
  components: {
    UserManualContent
  }
})
</script>

<style>
.UserManual .doc-toc {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
  padding: 4px 16px;
  margin-bottom: 24px;
}
.UserManual .doc-toc ul {
  margin-bottom: 0;
}
.UserManual h2,
.UserManual h3,
.UserManual h4 {
  scroll-margin-top: 72px;
}
.UserManual img {
  max-width: 100%;
  height: auto;
}
  
</style>