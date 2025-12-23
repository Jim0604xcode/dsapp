export interface Item {
  favorite_headshot_id?: number;
  picture: string;
  ago: number;
}
export interface AgeGroup {
  range: string;
  item: Item[]; // 圖片 URI 陣列（可以是遠端 URL 或本地 URI）
  isExpanded: boolean; // 摺疊狀態
  isLocked: boolean; // Lock狀態
  page: number;
}
