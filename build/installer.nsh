; EMCL optional feature selection.
; The selection is written to resources/emcl-features.json and applied by the
; launcher on first start. Updating an existing installation keeps its config
; and skips this page.

!include "nsDialogs.nsh"
!include "LogicLib.nsh"

Var EmclNbtCheck
Var EmclServerCheck
Var EmclDevCheck
Var EmclJavaCheck

Page custom EmclFeaturesPageCreate EmclFeaturesPageLeave

!macro customPageAfterChangeDir
  ; Page is registered below; the macro hook is intentionally empty.
!macroend

Function EmclFeaturesPageCreate
  ; 更新/覆盖安装时保留已有配置，不再次询问功能。
  IfFileExists "$INSTDIR\EMCL.exe" 0 emclFreshInstall
    Abort
  emclFreshInstall:
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}

  ${NSD_CreateLabel} 0 0 100% 24u "核心启动功能始终安装。下面只选择额外入口；取消勾选不会删除已有存档或配置。"
  Pop $0

  ${NSD_CreateCheckBox} 0 34u 100% 14u "NBT 编辑器（level.dat / playerdata / .nbt）"
  Pop $EmclNbtCheck
  ${NSD_Check} $EmclNbtCheck

  ${NSD_CreateCheckBox} 0 54u 100% 14u "服务器工具（本地服务端 / RCON / 内网穿透）"
  Pop $EmclServerCheck
  ${NSD_Check} $EmclServerCheck

  ${NSD_CreateCheckBox} 0 74u 100% 14u "开发者工具（内部设置 / 公告管理）"
  Pop $EmclDevCheck

  ${NSD_CreateCheckBox} 0 94u 100% 14u "首次启动缺少 Java 时自动安装 Java 17"
  Pop $EmclJavaCheck

  ${NSD_CreateLabel} 0 120u 100% 28u "安装完成后仍可在 EMCL 设置中重新开启或关闭这些功能。"
  Pop $0

  nsDialogs::Show
FunctionEnd

Function EmclFeaturesPageLeave
  ${NSD_GetState} $EmclNbtCheck $EmclNbtCheck
  ${NSD_GetState} $EmclServerCheck $EmclServerCheck
  ${NSD_GetState} $EmclDevCheck $EmclDevCheck
  ${NSD_GetState} $EmclJavaCheck $EmclJavaCheck
FunctionEnd

!macro customInstall
  ${If} $EmclNbtCheck != ""
    FileOpen $0 "$INSTDIR\resources\emcl-features.json" w
    FileWrite $0 '{"nbt":'
    FileWrite $0 "$EmclNbtCheck"
    FileWrite $0 ',"servers":'
    FileWrite $0 "$EmclServerCheck"
    FileWrite $0 ',"devTools":'
    FileWrite $0 "$EmclDevCheck"
    FileWrite $0 ',"autoInstallJava":'
    FileWrite $0 "$EmclJavaCheck"
    FileWrite $0 '}'
    FileClose $0
  ${EndIf}
!macroend
