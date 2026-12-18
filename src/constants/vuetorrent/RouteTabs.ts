import { TorrentDetailTab } from './TorrentDetailTab'

export const SETTINGS_TABS = [
  'enhancedEdition',
  'vuetorrent',
  'behavior',
  'downloads',
  'connection',
  'speed',
  'bittorrent',
  'rss',
  'webui',
  'tagsAndCategories',
  'advanced',
] as const
export type SettingsTab = (typeof SETTINGS_TABS)[number]

export const SETTINGS_VUETORRENT_TABS = ['general', 'torrentCardList', 'torrentCardGrid', 'torrentCardTable', 'sidebar'] as const
export type SettingsVueTorrentTab = (typeof SETTINGS_VUETORRENT_TABS)[number]

export const RSS_TABS = ['feeds', 'rules'] as const
export type RssTab = (typeof RSS_TABS)[number]

export const TORRENT_DETAIL_TABS = Object.values(TorrentDetailTab).filter(tab => tab !== TorrentDetailTab.LAST_OPENED)
export type TorrentDetailRouteTab = Exclude<TorrentDetailTab, TorrentDetailTab.LAST_OPENED>
