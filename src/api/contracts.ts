export interface DrawRequest {
  invitationCode: string;
  phoneNumber: string;
  deviceId: string;
}

export interface DrawResponse {
  success: boolean;
  drawId?: string;
  prizeId?: string;
  prizeLabel?: string;
  prizeLabelZh?: string;
  isWin: boolean;
  message: string;
  timestamp?: string;
}

export interface AdminLoginRequest {
  pin: string;
}

export interface AdminLoginResponse {
  success: boolean;
  token?: string;
  message?: string;
}

export interface GetConfigResponse {
  success: boolean;
  prizes?: PrizeConfig[];
  riskConfig?: RiskConfig;
}

export interface PrizeConfig {
  id: string;
  level: string;
  levelZh: string;
  label: string;
  labelZh: string;
  iconName: string;
  color: string;
  textColor: string;
  currentStock: number;
  imageUrl?: string;
  imageLargeUrl?: string;
}

export interface RiskConfig {
  stockCapEnabled: boolean;
  timeReleaseEnabled: boolean;
  antiFraudEnabled: boolean;
  timeSlotStart: string;
  timeSlotEnd: string;
  simulatedHour: number;
  simulatedMinute: number;
  boostedMultiplier: number;
}

export interface UpdateStockRequest {
  prizeId: string;
  delta: number;
}

export interface UpdateStockResponse {
  success: boolean;
  message?: string;
  newStock?: number;
}

export interface ErrorResponse {
  success: false;
  error: string;
  code?: string;
}