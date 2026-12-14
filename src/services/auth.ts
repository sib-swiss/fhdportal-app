import Keycloak from 'keycloak-js'

interface Store {
    initOAuth: (keycloak: Keycloak) => void
}

const options = {
    url: import.meta.env.VITE_KEYCLOAK_URL,
    clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID,
    realm: import.meta.env.VITE_KEYCLOAK_REALM
}

const keycloak = new Keycloak(options)

let authenticated: boolean
let store: Store | null = null

// The fragment of a link to a heading of a page (/user_manual#create-validate-and-upload-the-bundle) is lost in the
// round trip to Keycloak: keep it for the time of the login, and hand it to the application once it is started
// (takeRestoredHash(), used by main.ts to scroll to the heading). Keycloak's own fragments (#error=..., #state=...)
// are not kept.
const KEYCLOAK_FRAGMENT = /[#&](state|error|code|session_state|iss)=/
const PENDING_HASH_KEY = 'fega.pendingHash'
let restoredHash = ''

function rememberHash(): void {
    const { hash, pathname } = window.location
    if (hash && !KEYCLOAK_FRAGMENT.test(hash)) {
        sessionStorage.setItem(PENDING_HASH_KEY, JSON.stringify({ pathname, hash }))
    }
}

function recallHash(): string {
    const raw = sessionStorage.getItem(PENDING_HASH_KEY)
    if (!raw) return ''
    try {
        const pending = JSON.parse(raw)
        if (pending.pathname === window.location.pathname) {
            sessionStorage.removeItem(PENDING_HASH_KEY)
            return pending.hash
        }
    } catch {
        sessionStorage.removeItem(PENDING_HASH_KEY)
    }
    return ''
}

// The fragment of the page that was asked for, if it was lost in the login round trip (once)
function takeRestoredHash(): string {
    const hash = restoredHash
    restoredHash = ''
    return hash
}

async function init(onInitCallback: () => void): Promise<void> {
    rememberHash()
    try {
        let initOptions = {
            onLoad: 'check-sso',
            scope: 'openid profile roles dac:read dac:write policy:read policy:write submission:read submission:write membership:read membership:write dataset:read dac-portal-audience datarequest:read datarequest:write attachment:read attachment:write consent:write consent:read contract:read contract:write',
            checkLoginIframe: false,
            enableLogging: false,
            pkceMethod: 'S256', // Use PKCE for security
            flow: 'standard' // Authorization code flow

            // silentCheckSsoRedirectUri: window.location.origin + "/assets/silent-check-sso.html"
        }
        if (options.url == 'http://0.0.0.0:8080') {
            initOptions = {
                onLoad: 'check-sso',
                checkLoginIframe: false
                // silentCheckSsoRedirectUri: window.location.origin + "/assets/silent-check-sso.html"
            }
        }
        authenticated = await keycloak.init(initOptions)
        restoredHash = recallHash()
        onInitCallback()
    } catch (error) {
        if (error.error === 'login_required') {
            keycloak.login()
        }
        console.error('Failed to initialize Keycloak')
        console.error(error)
    }
}

async function initStore(storeInstance: Store): Promise<void> {
    try {
        store = storeInstance
        store.initOAuth(keycloak)
        if (!authenticated) {
            // alert('not authenticated')
        }
    } catch (error) {
        console.error('Failed to initialize store')
        console.error(error)
    }
}

async function refreshToken(force = false) {
    try {
        await keycloak.updateToken(force ? -1 : 30)
        return keycloak
    } catch (error) {
        console.error('Failed to refresh token')
        console.error(error)
        keycloak.login()
    }
}

function login(): void {
    // idpHint is the IDP alias field in Keycloak

    let loginOptions = {
        idpHint: 'switch-fega',
        scope: 'openid profile roles dac:read dac:write policy:read policy:write submission:read submission:write membership:read membership:write dataset:read dac-portal-audience datarequest:read datarequest:write attachment:read attachment:write consent:write consent:read contract:read contract:write'
    }
    if (options.url === 'http://0.0.0.0:8080') {
        loginOptions = {
            idpHint: 'switch-fega'
        }
    } else if (options.url.indexOf('biomedit.ch') > -1) {
        loginOptions = {
            idpHint: 'saml',
            scope: 'openid profile roles dac:read dac:write policy:read policy:write submission:read submission:write membership:read membership:write dataset:read dac-portal-audience datarequest:read datarequest:write attachment:read attachment:write consent:write consent:read contract:read contract:write'
        }
    }
    keycloak.login(loginOptions)
}

function logout(url: string): void {
    keycloak.logout({ redirectUri: url })
}

const service = {
    init,
    takeRestoredHash,
    initStore,
    refreshToken,
    logout,
    login
}

export default service
