const THEME_LIGHT = 1;
const THEME_DARK = 2;
const SUDOKU_CENTRE_AUTO = 1;
const SUDOKU_CENTRE_LARGE = 2;
const SUDOKU_CENTRE_SMALL = 3;
const STAR_DOTS_HIGH = 1;
const STAR_DOTS_LOW = 2;
const STAR_DOTS_DISABLED = 3;

function getCookie(name) {
    var v = document.cookie.match('(^|;) ?' + name + '=([^;]*)(;|$)');
    return v ? v[2] : null;
}

function setCookie(name, value, days) {
    var d = new Date;
    d.setTime(d.getTime() + 24 * 60 * 60 * 1000 * days);
    document.cookie = name + "=" + value + ";path=/;SameSite=Lax;expires=" + d.toGMTString();
}

function deleteCookie(name) {
    setCookie(name, '', -1);
}

/**
 * Helper that attempts to parse the value as a boolean flag (true/false) to make the settings
 * code more concise.
 *
 * @param {any} value
 */
function parseBooleanish(value) {
    if (!value) {
        return false;
    }

    if (typeof value === 'string') {
        if (value === "true" || value === "1") {
            return true;
        }
        if (value === "false" || value === "0" || value == "") {
            return false;
        }
    } else if (typeof value === "number") {
        return value > 0;
    }

    return Boolean(value);
}

const UserSettings = {
    // Cookie Expiry Constant
    _expDate: 2147483647,

    // Do responsive layout for wider screens
    _responsive_mode: 1,
    set responsive_mode(newMode) {
        const modeInt = newMode ? parseInt(newMode, 10) : 1;
        this._responsive_mode = modeInt;

        let verb = (modeInt === 2 || modeInt === 3) ? 'add' : 'remove';
        let flipVerb = (modeInt === 3) ? 'add' : 'remove';
        let streamVerb = (modeInt === 4) ? 'add' : 'remove';
        document.getElementById("app-container").classList[verb]("responsive");
        document.getElementById("app-container").classList[flipVerb]("responsive-flip");
        document.getElementById("app-container").classList[streamVerb]("streaming-mode");
        document.getElementById("responsive_settings_opt").value = modeInt;

        // Handle Cookie dynamically (This is to allow Solver Mode also save this setting)
        if (modeInt === 1) {
            deleteCookie('responsive_mode');
        } else {
            setCookie('responsive_mode', modeInt, this._expDate);
        }
    },
    get responsive_mode() {
        return this._responsive_mode;
    },

    // Toggle timer bar visibility
    _timerbar_status: 1,
    set timerbar_status(newValue) {
        const valueInt = newValue ? parseInt(newValue, 10) : 1;
        this._timerbar_status = valueInt;

        document.getElementById("timer_bar_opt").value = valueInt;
        document.getElementById("stop_watch").style.display = (valueInt === 2) ? 'none' : 'block';
        this.attemptSave();
    },
    get timerbar_status() {
        return this._timerbar_status;
    },

    _auto_save_history: false,
    set auto_save_history(newValue) {
        this._auto_save_history = newValue === "1" || newValue === "true" || newValue === true;
        document.getElementById("auto_save_history_opt").value = this._auto_save_history ? "1" : "0";
        this.attemptSave();
    },
    get auto_save_history() {
        return this._auto_save_history;
    },

    // Toggle mouse middle button settings
    _mousemiddle_button: 1,
    set mousemiddle_button(newValue) {
        const valueInt = newValue ? parseInt(newValue, 10) : 1;
        this._mousemiddle_button = valueInt;

        document.getElementById("mousemiddle_settings_opt").value = valueInt;
        this.attemptSave();
    },
    get mousemiddle_button() {
        return this._mousemiddle_button;
    },

    // Toggle language
    _language: null,
    set app_language(newValue) {
        this._language = newValue;

        document.getElementById("language_opt").value = newValue;
        trans();
        this.attemptSave();
    },
    get app_language() {
        return this._language;
    },

    detectBrowserLanguage: function() {
        const browserLang = (navigator.language || navigator.userLanguage || '').toLowerCase();
        if (browserLang.startsWith('zh')) return 'ZH';
        if (browserLang.startsWith('ja')) return 'JP';
        return 'EN';
    },

    // Conflict detection
    _conflict_detection: 1,
    set conflict_detection(newValue) {
        const valueInt = newValue ? parseInt(newValue, 10) : 1;
        this._conflict_detection = valueInt;

        document.getElementById("conflict_detection_opt").value = valueInt;

        // Handle Cookie dynamically (This is to allow Solver Mode also save this setting)
        if (valueInt === 3) {
            setCookie('conflict_detection', valueInt, this._expDate);
        } else {
            deleteCookie('conflict_detection');
        }

        pu.redraw();
    },
    get conflict_detection() {
        return this._conflict_detection;
    },
    get show_conflicts() {
        return this._conflict_detection > 1
    },

    // Check conflicts on pencil marks
    _check_pencil_marks: false,
    set check_pencil_marks(newValue) {
        this._check_pencil_marks = parseBooleanish(newValue);
        document.getElementById("check_pencil_marks_opt").value = this._check_pencil_marks ? "1" : "0";
        if (window.pu)
            pu.redraw();
        this.attemptSave();
    },
    get check_pencil_marks() {
        return this._check_pencil_marks;
    },

    // Star Battle Dot handling
    _starbattle_dots: 1,
    set starbattle_dots(newValue) {
        const valueInt = newValue ? parseInt(newValue, 10) : 1;
        this._starbattle_dots = valueInt;

        document.getElementById("starbattle_settings_opt").value = valueInt;
        this.attemptSave();
    },
    get starbattle_dots() {
        return this._starbattle_dots;
    },

    // Surface Second Color handling
    _secondcolor: 2,
    set secondcolor(newValue) {
        const valueInt = newValue ? parseInt(newValue, 10) : 2;
        this._secondcolor = valueInt;

        document.getElementById("secondcolor_settings_opt").value = valueInt;
        this.attemptSave();
    },
    get secondcolor() {
        return this._secondcolor;
    },

    // Sudoku number size handling
    _sudoku_normal_size: 1,
    set sudoku_normal_size(newValue) {
        const valueInt = newValue ? parseInt(newValue, 10) : 1;
        this._sudoku_normal_size = valueInt;

        document.getElementById("sudoku_settings_normal_opt").value = valueInt;
        this.attemptSave();
    },
    get sudoku_normal_size() {
        return this._sudoku_normal_size;
    },
    get sudoku_normal_bottom() {
        return this._sudoku_normal_size === 2;
    },

    _sudoku_centre_size: 1,
    set sudoku_centre_size(newValue) {
        const valueInt = newValue ? parseInt(newValue, 10) : 1;
        this._sudoku_centre_size = valueInt;

        document.getElementById("sudoku_settings_opt").value = valueInt;
        this.attemptSave();
    },
    get sudoku_centre_size() {
        return this._sudoku_centre_size;
    },

    _outline_text: false,
    set outline_text(newValue) {
        this._outline_text = parseBooleanish(newValue);
        document.getElementById("outline_text_opt").value = this._outline_text ? "1" : "0";
        if (window.pu)
            pu.redraw();
        this.attemptSave();
    },
    get outline_text() {
        return this._outline_text;
    },

    _custom_colors_on: false,
    set custom_colors_on(newValue) {
        const stringValue = String(newValue);
        const valueInt = (stringValue === 'true' || stringValue === '2') ? 2 : 1;

        this._custom_colors_on = (valueInt === 2);

        if (this._custom_colors_on) {
            // On
            let mode = pu.mode[pu.mode.qa].edit_mode;
            pu.mode_set(mode); // Update mode UI, including custom color selector
        } else {
            // Off
            document.getElementById('style_special').style.display = 'none';
        }
        document.getElementById("custom_color_opt").value = valueInt;

        pu.redraw();
    },
    get custom_colors_on() {
        return this._custom_colors_on;
    },

    // Setting to ignore all
    _ignore_line_style: false,
    set ignore_line_style(newValue) {
        this._ignore_line_style = parseBooleanish(newValue);
        document.getElementById("ignore_line_style_opt").value = this._ignore_line_style ? "1" : "0";
        this.attemptSave();
    },
    get ignore_line_style() {
        return this._ignore_line_style;
    },

    // This setting is for whether the user wants local storage to be used at all, ever
    _local_storage: true,
    set local_storage(newValue) {
        const valueString = String(newValue);
        const valueInt = (valueString === 'true' || valueString === '1') ? 1 : 4;

        this._local_storage = (valueInt === 1);

        document.getElementById("allow_local_storage").value = valueInt;
        this.attemptSave();
    },
    get local_storage() {
        return this._local_storage;
    },

    // This setting is for whether the current puzzle should be saved
    _save_current_puzzle: undefined,
    set save_current_puzzle(newValue) {
        this._save_current_puzzle = newValue;
    },
    get save_current_puzzle() {
        // Check if we explicitly set this puzzle to not allow saving to local storage.
        if (this._save_current_puzzle !== undefined) {
            return this._save_current_puzzle;
        }

        // Default to whether saving is turned on in general.
        return this._local_storage;
    },

    _reload_button: 2,
    set reload_button(newValue) {
        const valueString = String(newValue);
        let valueInt = 2;

        if (valueString === "ON" || valueString === 'true' || valueString === '1') {
            valueInt = 1;
        }

        this._reload_button = valueInt;

        document.getElementById("reload_button").value = valueInt;
        this.attemptSave();
    },
    get reload_button() {
        return this._reload_button === 1;
    },

    _shortcuts_enabled: 1,
    set shortcuts_enabled(newValue) {
        this._shortcuts_enabled = newValue;

        document.getElementById("enable_shortcuts_opt").value = newValue ? 1 : 2;
    },
    get shortcuts_enabled() {
        return this._shortcuts_enabled;
    },

    _gridtype: "square",
    set gridtype(newValue) {
        newValue = newValue || "square";
        this._gridtype = newValue;

        document.getElementById("gridtype").value = newValue;
    },
    get gridtype() {
        return this._gridtype;
    },

    _tab_settings: [],
    set tab_settings(newValue) {
        newValue = newValue || [];
        this._tab_settings = newValue;
    },
    get tab_settings() {
        return this._tab_settings;
    },

    _color_theme: THEME_LIGHT,
    _theme_urls: {
        1: "./css/light_theme.css",
        2: "./css/dark_theme.css"
    },
    set color_theme(newValue) {
        const valueInt = newValue ? parseInt(newValue, 10) : THEME_LIGHT;
        if (this._color_theme === valueInt)
            return; // avoid loading the theme css repeatedly

        this._color_theme = valueInt;

        let themeStylesheet = this._theme_urls[valueInt];
        if (!themeStylesheet) {
            themeStylesheet = this._theme_urls[THEME_LIGHT];
        }

        document.getElementById("theme_mode_opt").value = valueInt;
        if (style_tag_cache['color_theme']) {
            style_tag_cache['color_theme'].href = themeStylesheet;
        } else {
            console.error('Could not find color theme stylesheet to change.');
        }

        if (window.pu) {
            pu.set_redoundocolor();
            pu.redraw();
        }
        this.attemptSave();
    },
    get color_theme() {
        return this._color_theme;
    },

    _displaysize: 38,
    set displaysize(newValue) {
        var valueInt = newValue ? parseInt(newValue, 10) : 38;

        if (valueInt > 90) {
            valueInt = 90;
            infoMsg(PenpaText.get('display_size_max'));
        }
        if (valueInt < 12) {
            valueInt = 12;
            infoMsg(PenpaText.get('display_size_min'));
        }

        this._displaysize = valueInt;

        document.getElementById("nb_size3").value = valueInt;
        document.getElementById("nb_size3_r").value = valueInt;
        if (window.pu) {
            redraw_grid();
        }
    },
    get displaysize() {
        return this._displaysize;
    },

    _draw_edges: false,
    set draw_edges(newValue) {
        const button = document.getElementById("edge_button");
        this._draw_edges = newValue;
        button.textContent = PenpaText.get(newValue ? "on" : "off");

        if (window.pu) {
            if (!newValue) {
                pu.cursol = pu.centerlist[0];
            }
            pu.type = pu.type_set();
            pu.redraw();
        }
    },
    get draw_edges() {
        return this._draw_edges;
    },

    _show_solution: true,
    set show_solution(newValue) {
        const button = document.getElementById("visibility_button");
        this._show_solution = newValue;
        button.textContent = PenpaText.get(newValue ? "on" : "off");

        if (window.pu) {
            pu.redraw();
        }
    },
    get show_solution() {
        return this._show_solution;
    },

    _shorten_links: false,
    set shorten_links(newValue) {
        this._shorten_links = parseBooleanish(newValue);
        document.getElementById("shorten_links_dropdown").value = this._shorten_links ? 1 : 0;
        document.getElementById("auto_shorten_chk").checked = this._shorten_links ? 'checked' : null;
        this.attemptSave();
    },
    get shorten_links() {
        return this._shorten_links;
    },

    /** @private Stored value for warn_long_links setting. */
    _warn_long_links: true,
    /**
     * When enabled, warn the user that the generated link may be too long and cause "URI too long"
     * error when attempting to visit as normal. Infrequent/new Penpa users may not know that this
     * issue can happen and requires working around via the "Load" button.
     *
     * @param {boolean} newValue New value to set.
     */
    set warn_long_links(newValue) {
        this._warn_long_links = parseBooleanish(newValue);
        document.getElementById("warn_long_links_dropdown").value = this._warn_long_links ? 1 : 0;
        document.getElementById("warn_long_links_chk").checked = this._warn_long_links ? 'checked' : null;
    },
    get warn_long_links() {
        return this._warn_long_links;
    },

    _panel_shown: false,
    set panel_shown(newValue) {
        if (newValue === undefined) {
            newValue = false;
        }
        this._panel_shown = newValue;

        const dropdown = document.getElementById('panel_button');
        dropdown.value = newValue ? 1 : 2;

        const button = document.getElementById("quick_panel_toggle");
        button.textContent = newValue ? PenpaText.get('on') : PenpaText.get('off');

        panel_onoff();
    },
    get panel_shown() {
        return this._panel_shown;
    },

    _quick_panel_btn: true,
    set quick_panel_button(newValue) {
        if (newValue === undefined) {
            newValue = false;
        }
        this._quick_panel_btn = newValue;

        const dropdown = document.getElementById('quick_panel_dropdown');
        dropdown.value = newValue ? 1 : 2;

        const button = document.getElementById("quick_panel_toggle");
        const label = document.getElementById("quick_panel_toggle_label");

        button.classList[newValue ? 'remove' : 'add']('is_hidden');
        label.classList[newValue ? 'remove' : 'add']('is_hidden');

        this.attemptSave();
    },
    get quick_panel_button() {
        return this._quick_panel_btn;
    },

    _resize_whitespace: false,
    set resize_whitespace(newValue) {
        const button = document.getElementById("resize_whitespace_button");
        this._resize_whitespace = newValue;
        button.textContent = PenpaText.get(newValue ? "on" : "off");
    },
    get resize_whitespace() {
        return this._resize_whitespace;
    },

    can_save: [
        'auto_save_history',
        'check_pencil_marks',
        'app_language',
        'color_theme',
        'conflict_detection',
        'custom_colors_on',
        'ignore_line_style',
        'local_storage',
        'mousemiddle_button',
        'outline_text',
        'quick_panel_button',
        'reload_button',
        'responsive_mode',
        'secondcolor',
        'shorten_links',
        'starbattle_dots',
        'sudoku_centre_size',
        'sudoku_normal_size',
        'timerbar_status',
        'warn_long_links'
    ],
    gridtype_size: [
        'gridtype',
        'displaysize'
    ],

    clearSettings: function() {
        this.can_save.forEach(function(setting) {
            deleteCookie(setting);
        });
        this.gridtype_size.forEach(function(setting) {
            deleteCookie(setting);
        });
        deleteCookie('tab_settings');
        // deleteCookie("different_solution_tab");

        infoMsg(PenpaText.get('clear_settings_message'));
    },

    _settingsLoaded: false,

    // Handle saving settings if needed
    attemptSave: function() {
        if (!this._settingsLoaded) {
            return;
        }

        this.can_save.forEach(function(setting) {
            setCookie(setting, UserSettings[setting], this._expDate);
        });
        this.gridtype_size.forEach(function(setting) {
            setCookie(setting, UserSettings[setting], this._expDate);
        });
        setCookie("tab_settings", JSON.stringify(getValues('mode_choices')), this._expDate);
        // setCookie("different_solution_tab", document.getElementById("multitab_settings_opt").value, this._expDate);
    },

    loadFromCookies: function(load = "others") {
        if (load === "others") {
            this.can_save.forEach(function(setting) {
                let cookieQuery = getCookie(setting);
                if (cookieQuery !== null) {
                    UserSettings[setting] = cookieQuery;
                }
            });

            if (!this._language) {
                this.app_language = this.detectBrowserLanguage();
            }

            const tab_cookie = getCookie("tab_settings");
            if (tab_cookie !== null) {
                UserSettings.tab_settings = JSON.parse(tab_cookie);
                if (UserSettings.tab_settings.length > 0) {
                    // document.getElementById('advance_button').value = "1";
                    advancecontrol_onoff("url");
                }
            }

            this._settingsLoaded = true;
        } else {
            this.gridtype_size.forEach(function(setting) {
                let cookieValue = getCookie(setting);
                if (cookieValue !== null) {
                    UserSettings[setting] = cookieValue;
                }
            });
        }
    }
};