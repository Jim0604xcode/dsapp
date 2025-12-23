export enum PCDidArrangeType {
  AGREE = 'AGREE',
  NOT_AGREE = 'NOT_AGREE',
  NOT_YET = 'NOT_YET',
}
export enum MPDidArrangeType {
  DID = 'DID',
  NOT_DID = 'NOT_DID',
  NOT_YET = 'NOT_YET',
}

export enum EPOADidArrangeType {
  DID = 'DID',
  NOT_DID = 'NOT_DID',
  NOT_YET = 'NOT_YET',
}

export enum CPDidArrangeType {
  BUDDHISM = 'BUDDHISM',
  TAOISM = 'TAOISM',
  CHRISTIANITY = 'CHRISTIANITY',
  NOT_YET = 'NOT_YET',
  CUSTOM = 'CUSTOM',
}

export enum CDidArrangeType {
  CHINESE = 'CHINESE',
  WEST = 'WEST',
  EF = 'EF',
  NOT_YET = 'NOT_YET',
  CUSTOM = 'CUSTOM',
}
export enum FDidArrangeType {
  CREMATION = 'CREMATION',
  BURIAL = 'BURIAL',
  NOT_YET = 'NOT_YET',
  CUSTOM = 'CUSTOM',
}
export enum ADidArrangeType {
  CB = 'CB',
  SAITGOR = 'SAITGOR',
  SAOTS = 'SAOTS',
  CR = 'CR',
  NOT_YET = 'NOT_YET',
  CUSTOM = 'CUSTOM',
}

export type ResData = {
  pc_count: number;
  pc_did_arrange: PCDidArrangeType;
  pc_contact_organization: string;
  pc_notes: string;
  pc_updated_at: string;
  mp_count: number;
  mp_did_arrange: MPDidArrangeType;
  mp_notes: string;
  mp_updated_at: string;
  epoa_count: number;
  epoa_did_arrange: EPOADidArrangeType;
  epoa_notes: string;
  epoa_updated_at: string;
  c_count: number;
  c_did_arrange: CDidArrangeType;
  c_notes: string;
  c_updated_at: string;
  c_custom: string;
  cp_count: number;
  cp_did_arrange: CPDidArrangeType;
  cp_notes: string;
  cp_updated_at: string;
  cp_custom: string;
  f_count: number;
  f_did_arrange: FDidArrangeType;
  f_notes: string;
  f_updated_at: string;
  f_custom: string;
  a_count: number;
  a_did_arrange: ADidArrangeType;
  a_notes: string;
  a_updated_at: string;
  a_custom: string;
};
