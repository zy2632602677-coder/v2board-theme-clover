import 'vue'

declare module 'vue' {
  interface ComponentCustomProperties {
    /** 当前后端是否为 Xboard（main.ts 注入） */
    $isXboard: boolean
  }
}

export {}
