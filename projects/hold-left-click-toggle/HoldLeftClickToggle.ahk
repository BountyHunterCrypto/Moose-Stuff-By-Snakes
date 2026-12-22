#Requires AutoHotkey v2.0

global toggle := false

; === CONFIGURATION ===
; Define your click locations here
clickLocations := [
    {x: 992, y: 541},  ; Location 1
    {x: 570, y: 286},  ; Location 2
    {x: 600, y: 300}   ; Add more locations as needed
]

; === F1: Toggle infinite left click at defined locations ===
F1::
{
    global toggle
    toggle := !toggle

    if toggle {
        SetTimer(ClickAtLocations, 10)  ; Start clicking at defined locations
    } else {
        SetTimer(ClickAtLocations, 0)    ; Stop clicking
    }
}

ClickAtLocations()
{
    global clickLocations

    for index, location in clickLocations {
        MouseMove(location.x, location.y, 0)
        DllCall("mouse_event", "UInt", 0x0002, "UInt", 0, "UInt", 0, "UInt", 0, "UInt", 0)  ; Left down
        Sleep(10)  ; Adjust this delay as needed
        DllCall("mouse_event", "UInt", 0x0004, "UInt", 0, "UInt", 0, "UInt", 0, "UInt", 0)  ; Left up
    }
}

; === F2: Smart Quick Stack sequence (with fixed clicking) ===
F2::
{
    ; Step 1: Stop farming
    Send("{F1}")
    Sleep(200)

    ; Step 2: Move to Quick Stack button
    MouseMove(570, 286, 0)  ; Adjust this to the Quick Stack button position
    Sleep(200)

    ; Step 3: Simulate 3 real clicks using SendEvent
    SendEvent("{Click}")
    Sleep(300)
    SendEvent("{Click}")
    Sleep(300)
    SendEvent("{Click}")
    Sleep(400)  ; Hold for 1 second total

    ; Step 4: Move back to farm position
    MouseMove(992, 541, 0)  ; Adjust this to the farming position
    Sleep(100)

    ; Step 5: Resume farming
    Send("{F1}")
}

; === Keeps mouse at farm position if farming is active ===
ForceMouseHold()
{
    MouseMove(992, 541, 0)  ; Adjust this to the farming position
}

; === Auto Quick Stack Timer: Runs every ~39 minutes to do quick stack automatically ===
SetTimer AutoQuickStack, 2351000  ; 2351 seconds = ~39 minutes

AutoQuickStack()
{
    global toggle

    if toggle { ; Only run if farming is active
        ; Pause farming
        toggle := false
        SetTimer(ClickAtLocations, 0)    ; Stop clicking
        DllCall("mouse_event", "UInt", 0x0004, "UInt", 0, "UInt", 0, "UInt", 0, "UInt", 0)  ; Left up

        ; Move to Quick Stack button
        MouseMove(570, 286, 0)  ; Adjust this to the Quick Stack button position
        Sleep(200)

        ; Click 3 times using SendEvent to auto stack
        SendEvent("{Click}")
        Sleep(300)
        SendEvent("{Click}")
        Sleep(300)
        SendEvent("{Click}")
        Sleep(400)

        ; Move back to farm spot
        MouseMove(992, 541, 0)  ; Adjust this to the farming position
        Sleep(100)

        ; Resume farming
        toggle := true
        DllCall("mouse_event", "UInt", 0x0002, "UInt", 0, "UInt", 0, "UInt", 0, "UInt", 0)  ; Left down
        SetTimer(ClickAtLocations, 10)  ; Restart clicking
    }
}

; === Ctrl+Alt+P: Show current mouse position clearly ===
^!p::
{
    MouseGetPos &x, &y
    MsgBox "📍 Mouse Position:`n→ X coordinate = " x "`n→ Y coordinate = " y, "Mouse Coordinate Tracker"
}

; === Esc to exit script ===
Esc::ExitApp
