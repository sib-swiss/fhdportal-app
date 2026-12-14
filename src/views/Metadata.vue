<template>
    <div class="Metadata maxWidth">
        <v-sheet min-height="70vh" rounded="lg">
            <v-container fluid style="position: relative">
                <PageTitle title="Metadata" />
                <v-alert type="info" variant="tonal" density="comfortable" class="mb-4" data-test="bundle-manual-link">
                    <strong>New to submission bundles?</strong>
                    The
                    <router-link :to="bundleManual" class="alert-link">user manual</router-link>
                    explains what each table contains and how the tables refer to each other, with a complete cancer example that includes clinical data in OMOP format.
                </v-alert>
                <v-card min-height="70vh" elevation="0">
                    <v-card-text>
                        <div v-if="version == 1">
                            <Schemas style="margin: auto; padding: auto" />
                        </div>
                        <div v-else>
                            <v-row>
                                <v-col cols="3">
                                    <v-toolbar color="light">
                                        <v-toolbar-title>List of Resources</v-toolbar-title>
                                    </v-toolbar>
                                    <v-list>
                                        <!-- <v-list-subheader>List of Resources</v-list-subheader> -->
                                        <v-list-item
                                            v-for="(
                                                resourceSchemas, resourceType
                                            ) in visibleSchemas"
                                            :key="`nav${resourceType}`"
                                            link
                                            :title="resourceType"
                                            :active="resourceType === activeResource"
                                            @click="activeResource = resourceType"
                                        ></v-list-item>
                                    </v-list>
                                </v-col>
                                <v-col>
                                    <v-tabs v-model="activeSchema">
                                        <v-tab value="data_schema">Data Schema</v-tab>
                                        <v-tab value="ui_schema">UI Schema</v-tab>
                                    </v-tabs>
                                    <template
                                        v-if="
                                            activeResource &&
                                            activeSchema &&
                                            schemas[activeResource] !== undefined &&
                                            schemas[activeResource][activeSchema] !== undefined
                                        "
                                    >
                                        <h2 class="my-3 w-100">
                                            {{ activeResource }}
                                            <v-btn variant="flat" class="float-right" @click="copy"
                                                ><v-icon icon="mdi-clipboard" /><v-tooltip
                                                    activator="parent"
                                                    location="bottom"
                                                    >Copy to Clipboard</v-tooltip
                                                ></v-btn
                                            >
                                        </h2>
                                        <perfect-scrollbar style="height: calc(100vh - 360px)">
                                            <vue-json-pretty
                                                :show-line-number="true"
                                                :show-line="false"
                                                :data="schemas[activeResource][activeSchema]"
                                            />
                                        </perfect-scrollbar>
                                    </template>
                                </v-col>
                            </v-row>
                        </div>
                    </v-card-text>
                </v-card>
            </v-container>
        </v-sheet>
    </div>
</template>

<script>
import Schemas from '@/assets/documentation/Schemas.md'
import { defineComponent } from 'vue'
import useClipboard from 'vue-clipboard3'
import { useSchemaStore } from '@/stores/schemas.js'
import { mapState } from 'pinia'
import VueJsonPretty from 'vue-json-pretty'
import 'vue-json-pretty/lib/styles.css'
import _ from 'lodash'
import PageTitle from '@/components/shared/PageTitle.vue'
export default defineComponent({
    name: 'MetadataView',
    components: {
        VueJsonPretty,
        Schemas,
        PageTitle
    },
    data() {
        return {
            version: 2,
            // the section of the user manual about the tables of a submission bundle
            bundleManual: '/user_manual#register-a-submission-with-a-submission-bundle-the-fega-cli-tool',
            activeResource: 'Study',
            activeSchema: 'data_schema'
        }
    },
    methods: {
        async copy() {
            const { toClipboard } = useClipboard()
            const json = JSON.stringify(this.schemas[this.activeResource][this.activeSchema])
            try {
                await toClipboard(json)
                this.$notify({ type: 'success', text: 'Copied to clipboard' })
            } catch (e) {
                console.error(e)
            }
        }
    },
    computed: {
        ...mapState(useSchemaStore, ['schemas']),
        visibleSchemas() {
            let schemas = {}
            _.forEach(this.schemas, (s, rT) => {
                if (!_.isEmpty(s.ui_schema)) {
                    schemas[rT] = s
                }
            })
            return schemas
        }
    },
    mounted() {
        const schemaStore = useSchemaStore()
        schemaStore.getSchemas()
    }
})
</script>

<style scoped>
/* a link in an alert takes the colour of the alert instead of the browser blue */
.alert-link {
    color: inherit;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 2px;
}
.alert-link:hover {
    text-decoration-thickness: 2px;
}
</style>
