export interface SiteSearchItem {
  id: string;
  title: string;
  href: string;
}

export interface SiteSearchResponse {
  pageList: SiteSearchItem[];
  tourList: SiteSearchItem[];
  blogList: SiteSearchItem[];
}
