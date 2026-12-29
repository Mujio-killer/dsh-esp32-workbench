window.__ModuleLoader__.load({
  id: 'dsh-esp32-workbench',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const ROUTE = '/esp32-workbench/data.json'
    const WEEK_MS = 7 * 24 * 60 * 60 * 1000

    let localeService = null
    function activeLocale() {
      try {
        if (localeService) return String(localeService.getLocale().active || 'en')
      } catch (error) {
        // fall through to the browser hint
      }
      return typeof navigator === 'undefined' ? 'en' : navigator.language || 'en'
    }

    const TEXT = {
      zh: {
        title: 'ESP32 工作台',
        subtitle: '每周一自动搜罗全网有趣的 ESP32 产品与项目：简介、截图、成本、难点、视频',
        refresh: '刷新',
        retry: '重试',
        loading: '正在翻阅本周的藏品…',
        empty: '还没有新发现。下一轮自动搜集在周一 09:00，也可以让 agent 立刻补一轮。',
        error: '数据读取失败，请稍后重试。',
        stale: '数据文件暂时读不到，先显示最近一次成功读取的内容。',
        updated: '最近更新',
        items: '件藏品',
        newBadge: '本周新增',
        all: '全部',
        back: '← 返回列表',
        intro: '简介',
        cost: '成本估算',
        difficulty: '难点评分',
        difficultyShort: '难点',
        source: '来源',
        addedAt: '加入时间',
        productPage: '打开产品页面',
        video: '看视频',
        noMedia: '暂无截图',
        noIntro: '暂无简介。',
        noCost: '暂无估算',
        noDifficulty: '暂无评分',
        mediaNote: '截图来自公开页面，可能因外链失效而缺失。',
        footer: '数据每周一 09:00（UTC+8）自动更新 · 来源为公开网络',
      },
      en: {
        title: 'ESP32 workbench',
        subtitle: 'Interesting ESP32 products and projects, every Monday: intro, screenshots, cost, difficulty, video',
        refresh: 'Refresh',
        retry: 'Retry',
        loading: 'Fetching this week’s finds…',
        empty: 'No finds yet. The next sweep runs Monday 09:00 (UTC+8); ask the agent to run one now.',
        error: 'Could not read the workbench data. Try again shortly.',
        stale: 'The data file is unreadable right now; showing the last successful read.',
        updated: 'Updated',
        items: 'items',
        newBadge: 'New',
        all: 'All',
        back: '← Back to list',
        intro: 'Intro',
        cost: 'Cost estimate',
        difficulty: 'Difficulty',
        difficultyShort: 'Difficulty',
        source: 'Source',
        addedAt: 'Added',
        productPage: 'Open product page',
        video: 'Watch video',
        noMedia: 'No screenshot',
        noIntro: 'No intro yet.',
        noCost: 'No estimate',
        noDifficulty: 'No rating',
        mediaNote: 'Screenshots come from public pages and may disappear when a link dies.',
        footer: 'Updated every Monday 09:00 (UTC+8) · sourced from the public web',
      },
    }

    function t(key) {
      const tag = String(activeLocale()).toLowerCase().startsWith('zh') ? 'zh' : 'en'
      return TEXT[tag][key] || TEXT.en[key] || key
    }

    const localeListeners = new Set()
    function useLocaleVersion() {
      const [version, setVersion] = React.useState(0)
      React.useEffect(function () {
        function notify() { setVersion(function (n) { return n + 1 }) }
        localeListeners.add(notify)
        return function () { localeListeners.delete(notify) }
      }, [])
      return version
    }

    function parseDate(value) {
      if (!value) return null
      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const parts = value.split('-').map(Number)
        return new Date(parts[0], parts[1] - 1, parts[2])
      }
      const date = new Date(value)
      return isNaN(date.getTime()) ? null : date
    }

    function formatDate(value) {
      const date = parseDate(value)
      if (!date) return ''
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return date.getFullYear() + '/' + month + '/' + day
    }

    function normalizeItems(raw) {
      const seen = new Set()
      const items = []
      raw.forEach(function (entry) {
        if (!entry || typeof entry !== 'object') return
        const key = entry.url || entry.id || entry.title
        if (!key || seen.has(key)) return
        seen.add(key)
        items.push(entry)
      })
      items.sort(function (a, b) {
        return String(b.addedAt || '').localeCompare(String(a.addedAt || ''))
      })
      return items
    }

    function normalizeMedia(item) {
      const list = Array.isArray(item.media) ? item.media : []
      const out = []
      list.forEach(function (entry) {
        if (typeof entry === 'string' && /^https?:\/\//.test(entry)) {
          out.push({ src: entry, caption: '' })
        } else if (entry && typeof entry === 'object' && typeof entry.src === 'string' && /^https?:\/\//.test(entry.src)) {
          out.push({ src: entry.src, caption: typeof entry.caption === 'string' ? entry.caption : '' })
        }
      })
      return out
    }

    function chipIcon(size) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        'aria-hidden': true, style: { display: 'block' },
      },
        h('rect', { x: 4, y: 6, width: 16, height: 12, rx: 2, stroke: 'currentColor', strokeWidth: 1.6 }),
        h('rect', { x: 9, y: 10, width: 6, height: 4, rx: 1, fill: 'currentColor' }),
        h('path', { d: 'M4 3v3M20 3v3M4 18v3M20 18v3', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }))
    }

    const STYLE_TEXT = [
      '.esp32wb-page{height:100%;overflow-y:auto;padding:22px 26px 40px;max-width:1080px;margin:0 auto;width:100%;box-sizing:border-box;color:var(--dsw-alias-label-primary);font:inherit}',
      '.esp32wb-pagehead{display:flex;align-items:flex-start;gap:12px;margin-bottom:16px;flex-wrap:wrap}',
      '.esp32wb-pagehead h1{margin:0;font-size:20px;font-weight:650;letter-spacing:0.2px}',
      '.esp32wb-pagehead p{margin:6px 0 0;font-size:13px;color:var(--dsw-alias-label-secondary);line-height:1.5}',
      '.esp32wb-pageheadright{margin-left:auto;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:flex-end}',
      '.esp32wb-meta{font-size:11.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}',
      '.esp32wb-btn{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border-radius:7px;padding:5px 11px;font:inherit;font-size:12.5px;line-height:1.5;cursor:pointer}',
      '.esp32wb-btn:hover{background:var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-3))}',
      '.esp32wb-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.esp32wb-btn:disabled{opacity:0.55;cursor:default}',
      '.esp32wb-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}',
      '.esp32wb-chip{font-size:11.5px;line-height:1.7;padding:1px 9px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font:inherit}',
      '.esp32wb-chip[aria-pressed="true"]{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2)}',
      '.esp32wb-chip:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.esp32wb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}',
      '.esp32wb-card{display:flex;flex-direction:column;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;overflow:hidden;cursor:pointer;text-align:left;padding:0}',
      '.esp32wb-card:hover{border-color:var(--dsw-alias-border-l2)}',
      '.esp32wb-card:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.esp32wb-thumb{aspect-ratio:16/9;background:var(--dsw-alias-bg-layer-2);display:flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-secondary);overflow:hidden}',
      '.esp32wb-thumb img{width:100%;height:100%;object-fit:cover;display:block}',
      '.esp32wb-thumbfallback{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11.5px;color:var(--dsw-alias-label-secondary)}',
      '.esp32wb-cardbody{padding:12px 14px 14px;display:flex;flex-direction:column;gap:8px}',
      '.esp32wb-cardtitle{font-size:14.5px;font-weight:650;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '.esp32wb-blurb{margin:0;font-size:12.5px;line-height:1.55;color:var(--dsw-alias-label-secondary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '.esp32wb-cardmeta{display:flex;align-items:center;gap:8px;font-size:11.5px;color:var(--dsw-alias-label-secondary);flex-wrap:wrap}',
      '.esp32wb-tags{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap}',
      '.esp32wb-tag{font-size:11px;line-height:1.7;padding:0 7px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}',
      '.esp32wb-new{flex:none;font-size:10.5px;line-height:1.7;padding:0 6px;border-radius:999px;color:var(--dsw-alias-brand-primary);border:1px solid var(--dsw-alias-brand-primary)}',
      '.esp32wb-detail{display:flex;flex-direction:column;gap:16px}',
      '.esp32wb-back{align-self:flex-start;background:none;border:none;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;cursor:pointer;padding:0}',
      '.esp32wb-back:hover{color:var(--dsw-alias-label-primary)}',
      '.esp32wb-back:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:3px;border-radius:4px}',
      '.esp32wb-dtitle{margin:0;font-size:19px;font-weight:650;line-height:1.4}',
      '.esp32wb-hero{border-radius:12px;overflow:hidden;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);display:flex;align-items:center;justify-content:center}',
      '.esp32wb-hero img{max-width:100%;max-height:420px;object-fit:contain;display:block}',
      '.esp32wb-caption{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin:-8px 0 0}',
      '.esp32wb-intro{margin:0;font-size:13.5px;line-height:1.7;color:var(--dsw-alias-label-primary)}',
      '.esp32wb-infogrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}',
      '.esp32wb-info{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:4px}',
      '.esp32wb-infolabel{font-size:11px;color:var(--dsw-alias-label-secondary)}',
      '.esp32wb-infovalue{font-size:13px;line-height:1.5}',
      '.esp32wb-actions{display:flex;gap:8px;flex-wrap:wrap}',
      '.esp32wb-actionlink{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);text-decoration:none;border-radius:8px;padding:6px 12px;font-size:12.5px}',
      '.esp32wb-actionlink:hover{background:var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-3))}',
      '.esp32wb-actionlink:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.esp32wb-dots{display:inline-flex;gap:3px}',
      '.esp32wb-dot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-border-l2);display:inline-block}',
      '.esp32wb-dot.on{background:var(--dsw-alias-brand-primary)}',
      '.esp32wb-warn{font-size:12px;line-height:1.5;color:var(--dsw-alias-state-warn-primary);border:1px solid var(--dsw-alias-state-warn-primary);border-radius:8px;padding:6px 10px;margin-bottom:12px}',
      '.esp32wb-center{display:flex;flex-direction:column;align-items:center;gap:10px;padding:56px 16px;font-size:13px;color:var(--dsw-alias-label-secondary);text-align:center}',
      '.esp32wb-foot{margin-top:22px;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l1);font-size:11.5px;color:var(--dsw-alias-label-secondary)}',
    ].join('')

    function PanelIcon(props) {
      const size = props && props.size ? props.size : 16
      const active = Boolean(props && props.active)
      return h('span', {
        style: {
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: active ? 'var(--dsw-alias-brand-primary)' : 'currentColor',
        },
      }, chipIcon(size))
    }

    function Difficulty(props) {
      const score = Math.max(0, Math.min(5, Number(props.value) || 0))
      return h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6 } },
        h('span', { className: 'esp32wb-dots', 'aria-hidden': true },
          [1, 2, 3, 4, 5].map(function (n) {
            return h('span', { key: 'dot-' + n, className: n <= score ? 'esp32wb-dot on' : 'esp32wb-dot' })
          })),
        h('span', null, score ? t('difficultyShort') + ' ' + score + '/5' : t('noDifficulty')))
    }

    function MediaBlock(props) {
      const media = props.media
      return h('div', null,
        h('div', { className: 'esp32wb-hero' },
          h('img', { src: media.src, alt: media.caption || '', loading: 'lazy', decoding: 'async' })),
        media.caption ? h('p', { className: 'esp32wb-caption' }, media.caption) : null)
    }

    function Card(props) {
      const item = props.item
      const media = normalizeMedia(item)
      const added = parseDate(item.addedAt)
      const isNew = Boolean(added && Date.now() - added.getTime() < WEEK_MS)
      const tags = Array.isArray(item.tags) ? item.tags : []
      const score = Number(item.difficulty)

      return h('div', {
        className: 'esp32wb-card',
        role: 'button',
        tabIndex: 0,
        'aria-label': item.title,
        onClick: props.onOpen,
        onKeyDown: function (event) {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            props.onOpen()
          }
        },
      },
        h('div', { className: 'esp32wb-thumb' },
          media.length
            ? h('img', { src: media[0].src, alt: media[0].caption || item.title || '', loading: 'lazy', decoding: 'async' })
            : h('div', { className: 'esp32wb-thumbfallback' }, chipIcon(28), h('span', null, t('noMedia')))),
        h('div', { className: 'esp32wb-cardbody' },
          h('span', { className: 'esp32wb-cardtitle' }, item.title || item.url || ''),
          item.blurb ? h('p', { className: 'esp32wb-blurb' }, String(item.blurb)) : null,
          h('div', { className: 'esp32wb-cardmeta' },
            isNew ? h('span', { className: 'esp32wb-new' }, t('newBadge')) : null,
            item.cost ? h('span', null, String(item.cost)) : null,
            score ? h(Difficulty, { value: score }) : null,
            tags.length ? h('span', { className: 'esp32wb-tags' }, tags.slice(0, 3).map(function (tag) {
              return h('span', { key: 'tag-' + tag, className: 'esp32wb-tag' }, String(tag))
            })) : null)))
    }

    function Detail(props) {
      const item = props.item
      const media = normalizeMedia(item)
      const tags = Array.isArray(item.tags) ? item.tags : []
      const video = typeof item.video === 'string' && /^https?:\/\//.test(item.video) ? item.video : ''
      const url = typeof item.url === 'string' && /^https?:\/\//.test(item.url) ? item.url : ''
      const score = Number(item.difficulty)

      const info = []
      info.push(h('div', { key: 'cost', className: 'esp32wb-info' },
        h('span', { className: 'esp32wb-infolabel' }, t('cost')),
        h('span', { className: 'esp32wb-infovalue' }, item.cost ? String(item.cost) : t('noCost')),
        item.costNote ? h('span', { className: 'esp32wb-infolabel' }, String(item.costNote)) : null))
      info.push(h('div', { key: 'diff', className: 'esp32wb-info' },
        h('span', { className: 'esp32wb-infolabel' }, t('difficulty')),
        h('span', { className: 'esp32wb-infovalue' }, score ? h(Difficulty, { value: score }) : t('noDifficulty')),
        item.difficultyNote ? h('span', { className: 'esp32wb-infolabel' }, String(item.difficultyNote)) : null))
      info.push(h('div', { key: 'source', className: 'esp32wb-info' },
        h('span', { className: 'esp32wb-infolabel' }, t('source')),
        h('span', { className: 'esp32wb-infovalue' }, item.source ? String(item.source) : '—')))
      info.push(h('div', { key: 'added', className: 'esp32wb-info' },
        h('span', { className: 'esp32wb-infolabel' }, t('addedAt')),
        h('span', { className: 'esp32wb-infovalue' }, formatDate(item.addedAt) || '—')))

      const actions = []
      if (url) {
        actions.push(h('a', {
          key: 'page', className: 'esp32wb-actionlink', href: url,
          target: '_blank', rel: 'noreferrer noopener',
        }, t('productPage')))
      }
      if (video) {
        actions.push(h('a', {
          key: 'video', className: 'esp32wb-actionlink', href: video,
          target: '_blank', rel: 'noreferrer noopener',
        }, h('svg', { width: 13, height: 13, viewBox: '0 0 14 14', 'aria-hidden': true, style: { display: 'block' } },
          h('path', { d: 'M3 1.8l8 5.2-8 5.2z', fill: 'currentColor' })), t('video')))
      }

      return h('div', { className: 'esp32wb-detail' },
        h('button', {
          type: 'button', ref: props.backRef, className: 'esp32wb-back',
          onClick: props.onBack,
        }, t('back')),
        h('h2', { className: 'esp32wb-dtitle' }, item.title || ''),
        media.length ? media.map(function (entry, index) {
          return h(MediaBlock, { key: 'media-' + index, media: entry })
        }) : h('div', { className: 'esp32wb-thumb', style: { borderRadius: 12, border: '1px solid var(--dsw-alias-border-l1)' } },
          h('div', { className: 'esp32wb-thumbfallback' }, chipIcon(32), h('span', null, t('noMedia')))),
        h('p', { className: 'esp32wb-intro' }, item.intro ? String(item.intro) : (item.blurb ? String(item.blurb) : t('noIntro'))),
        h('div', { className: 'esp32wb-infogrid' }, info),
        actions.length ? h('div', { className: 'esp32wb-actions' }, actions) : null,
        tags.length ? h('div', { className: 'esp32wb-tags', style: { marginLeft: 0, justifyContent: 'flex-start' } },
          tags.map(function (tag) {
            return h('span', { key: 'tag-' + tag, className: 'esp32wb-tag' }, String(tag))
          })) : null,
        media.length ? h('p', { className: 'esp32wb-caption' }, t('mediaNote')) : null)
    }

    function WorkbenchPage() {
      useLocaleVersion()
      const [state, setState] = React.useState({ status: 'idle', data: null })
      const [tag, setTag] = React.useState('')
      const [selectedId, setSelectedId] = React.useState(null)
      const [reloadKey, setReloadKey] = React.useState(0)
      const backRef = React.useRef(null)

      const data = state.data || {}
      const items = normalizeItems(Array.isArray(data.items) ? data.items : [])
      const allTags = Array.from(new Set(items.reduce(function (acc, item) {
        return acc.concat(Array.isArray(item.tags) ? item.tags : [])
      }, [])))
      const allTagsKey = allTags.join('|')
      const idsKey = items.map(function (item) { return item.id || item.url || '' }).join('|')
      const selected = selectedId ? items.filter(function (item) { return stringId(item) === selectedId })[0] : null
      const busy = state.status === 'loading'

      function stringId(item) {
        return String(item.id || item.url || item.title || '')
      }

      React.useEffect(function () {
        let cancelled = false
        setState(function (prev) { return { status: 'loading', data: prev.data } })
        fetch(ROUTE, { cache: 'no-store', headers: { accept: 'application/json' } })
          .then(function (response) {
            return response.ok ? response.json() : Promise.reject(new Error('HTTP ' + response.status))
          })
          .then(function (payload) {
            if (!cancelled) setState({ status: 'ready', data: payload })
          })
          .catch(function () {
            if (!cancelled) setState(function (prev) { return { status: 'error', data: prev.data } })
          })
        return function () { cancelled = true }
      }, [reloadKey])

      React.useEffect(function () {
        if (tag && allTagsKey.split('|').indexOf(tag) === -1) setTag('')
      }, [tag, allTagsKey])

      React.useEffect(function () {
        if (selectedId && !selected) setSelectedId(null)
        // eslint-disable-next-line
      }, [selectedId, idsKey])

      React.useEffect(function () {
        if (selected && backRef.current) backRef.current.focus()
        // eslint-disable-next-line
      }, [selectedId])

      const head = h('div', { className: 'esp32wb-pagehead' },
        h('div', null,
          h('h1', null, t('title')),
          h('p', null, t('subtitle'))),
        h('div', { className: 'esp32wb-pageheadright' },
          h('span', { className: 'esp32wb-meta' }, data.updatedAt ? t('updated') + ' ' + formatDate(data.updatedAt) : ''),
          h('span', { className: 'esp32wb-meta' }, items.length ? items.length + ' ' + t('items') : ''),
          h('button', {
            type: 'button', className: 'esp32wb-btn', disabled: busy,
            onClick: function () { setReloadKey(function (n) { return n + 1 }) },
          }, t('refresh'))))

      if (selected) {
        return h('div', { className: 'esp32wb-page' },
          h('style', null, STYLE_TEXT),
          head,
          state.status === 'error' ? h('div', { className: 'esp32wb-warn' }, t('stale')) : null,
          h(Detail, {
            item: selected, backRef: backRef,
            onBack: function () { setSelectedId(null) },
          }))
      }

      let body
      if (state.status === 'error' && !items.length) {
        body = h('div', { className: 'esp32wb-center' },
          h('span', null, t('error')),
          h('button', {
            type: 'button', className: 'esp32wb-btn',
            onClick: function () { setReloadKey(function (n) { return n + 1 }) },
          }, t('retry')))
      } else if (state.status === 'loading' && !items.length) {
        body = h('div', { className: 'esp32wb-center' }, t('loading'))
      } else {
        const shown = tag ? items.filter(function (item) {
          return Array.isArray(item.tags) && item.tags.indexOf(tag) !== -1
        }) : items
        const chips = allTags.length > 1
          ? h('div', { className: 'esp32wb-chips' },
            h('button', {
              type: 'button', className: 'esp32wb-chip', 'aria-pressed': tag ? 'false' : 'true',
              onClick: function () { setTag('') },
            }, t('all')),
            allTags.map(function (name) {
              return h('button', {
                key: 'filter-' + name, type: 'button', className: 'esp32wb-chip',
                'aria-pressed': tag === name ? 'true' : 'false',
                onClick: function () { setTag(tag === name ? '' : name) },
              }, String(name))
            }))
          : null
        body = h('div', null,
          chips,
          shown.length
            ? h('div', { className: 'esp32wb-grid' }, shown.map(function (item) {
              return h(Card, {
                key: item.id || item.url || item.title,
                item: item,
                onOpen: function () { setSelectedId(stringId(item)) },
              })
            }))
            : h('div', { className: 'esp32wb-center' }, t('empty')))
      }

      return h('div', { className: 'esp32wb-page' },
        h('style', null, STYLE_TEXT),
        head,
        state.status === 'error' ? h('div', { className: 'esp32wb-warn' }, t('stale')) : null,
        data.stale ? h('div', { className: 'esp32wb-warn' }, t('stale')) : null,
        body,
        h('div', { className: 'esp32wb-foot' }, t('footer')))
    }

    return {
      inject: ['slots'],
      apply: function (ctx) {
        try {
          localeService = ctx.get('locale') || null
          if (localeService && typeof localeService.subscribe === 'function') {
            ctx.effect(function () {
              return localeService.subscribe(function () {
                localeListeners.forEach(function (notify) { notify() })
              })
            }, 'esp32-workbench locale bridge')
          }
        } catch (error) {
          localeService = null
        }
        ctx.slots.inject('sidebar.panellist', function () {
          try {
            return ctx.slots.register({
              name: 'sidebar.panellist',
              id: 'esp32-workbench',
              order: 40,
              label: function () { return t('title') },
            }, PanelIcon)
          } catch (error) {
            console.error('[esp32-workbench] sidebar registration failed', error)
            return function () {}
          }
        })
        ctx.slots.inject('main', function () {
          try {
            return ctx.slots.register({ name: 'main', key: 'esp32-workbench' }, WorkbenchPage)
          } catch (error) {
            console.error('[esp32-workbench] main panel registration failed', error)
            return function () {}
          }
        })
      },
    }
  },
})
