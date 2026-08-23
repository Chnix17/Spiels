export interface QuickSpiel {
  category: string;
  text: string;
}

export type EDDStatus = 'before-edd' | 'day-of-edd' | 'after-edd' | 'unknown';

export interface DeliveryScenario {
  scenario?: string;
  reasonCode?: string;
  problem?: string;
  rootCause?: string;
  kbArticle?: number;
  solution?: string;
  orderSituation?: string;
  procedure?: string;
  acknowledgement?: string;
  reasonCode1?: string;
  eddStatus?: EDDStatus;
  suggestionSpiel?: string;
}

export interface ExpediteProcess {
  scenario?: string;
  background?: string;
  solution?: string;
  link?: string;
  kbArticle?: number;
  procedure?: string;
  reasonCode?: string;
  additionalInfo?: string;
}

export interface EDRCases {
  beforeEDD?: string;
  dayOfEDD?: string;
}

export interface PaymentMethodSpiel {
  paymentMethod: string;
  refundSpiel: string;
}

export interface ReturnRefundRootCause {
  shopeePayNotActivated?: string;
  rootCause?: string;
  spiel?: string;
  paymentMethods?: PaymentMethodSpiel[];
  defaultPaymentMethod?: string;
  defaultRefundSpiel?: string;
}

export interface RootCauseSpiel {
  category?: string;
  apologySpiel?: string;
  empathySpiel?: string;
  courierInfo?: string;
  deliverySchedule?: string;
  helpCenterLink?: string;
  helpCenterArticle?: string;
}

export interface LogisticsRootCause {
  title?: string;
  spiel?: string;
  scenario?: string;
  caseToProcess?: string;
  issue?: string;
  additionalInfo?: string;
}

export interface LogisticsSchedule {
  courier?: string;
  spiel?: string;
  deliverySchedule?: string;
  helpCenterLink?: string;
  helpCenterArticle?: string;
}

export interface OutForDelivery {
  courier?: string;
  spiel?: string;
  deliverySchedule?: string;
  additionalInfo?: string;
}

export interface GeneralRootCause {
  title?: string;
  description?: string;
  helpCenterLink?: string;
  additionalInfo?: string;
}

export interface OrderCancel {
  scenario?: string;
  condition?: string;
  spiel?: string;
  procedure?: string;
  eligibility?: string;
  refundInfo?: string;
}

export interface ExpediteRootCause {
  location?: string;
  currentStatus?: string;
  beforeEDDSpiel?: string;
  dayOfEDDSpiel?: string;
  afterEDDSpiel?: string;
}

export interface SpielData {
  quickSpiels: QuickSpiel[];
  deliveryScenarios: DeliveryScenario[];
  expediteProcesses: ExpediteProcess[];
  edrCases: EDRCases[];
  rrArticles: number[];
  returnRefundRootCause: ReturnRefundRootCause[];
  rootCauseSpiels: RootCauseSpiel[];
  logisticsRootCause: LogisticsRootCause[];
  logisticsSchedule: LogisticsSchedule[];
  outForDelivery: OutForDelivery[];
  generalRootCause: GeneralRootCause[];
  orderCancel: OrderCancel[];
  expediteRootCause: ExpediteRootCause[];
}

export type SpielCategory = 'quick' | 'delivery' | 'expedite' | 'edr' | 'articles' | 'favorites' | 'returnrefund' | 'rootcause' | 'logistics' | 'logisticsschedule' | 'outfordelivery' | 'general' | 'ordercancel' | 'expediterootcause';
