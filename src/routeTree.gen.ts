/* eslint-disable */

// @ts-nocheck

// noinspection JSUnusedGlobalSymbols

// This file was updated for Cambay Kites routes.

import { Route as rootRouteImport } from './routes/__root'
import { Route as WishlistRouteImport } from './routes/wishlist'
import { Route as WholesaleRouteImport } from './routes/wholesale'
import { Route as TermsConditionsRouteImport } from './routes/terms-conditions'
import { Route as ShippingPolicyRouteImport } from './routes/shipping-policy'
import { Route as SearchRouteImport } from './routes/search'
import { Route as ReturnsRefundPolicyRouteImport } from './routes/returns-refund-policy'
import { Route as ProfileRouteImport } from './routes/profile'
import { Route as PrivacyPolicyRouteImport } from './routes/privacy-policy'
import { Route as OrderTrackingRouteImport } from './routes/order-tracking'
import { Route as OrderConfirmationRouteImport } from './routes/order-confirmation'
import { Route as KiteGuideRouteImport } from './routes/kite-guide'
import { Route as FestivalCollectionsRouteImport } from './routes/festival-collections'
import { Route as FaqRouteImport } from './routes/faq'
import { Route as ContactUsRouteImport } from './routes/contact-us'
import { Route as CheckoutRouteImport } from './routes/checkout'
import { Route as CategoriesRouteImport } from './routes/categories'
import { Route as CartRouteImport } from './routes/cart'
import { Route as BulkOrderRouteImport } from './routes/bulk-order'
import { Route as AboutUsRouteImport } from './routes/about-us'
import { Route as IndexRouteImport } from './routes/index'
import { Route as ProductSlugRouteImport } from './routes/product.$slug'
import { Route as CategorySlugRouteImport } from './routes/category.$slug'

const WishlistRoute = WishlistRouteImport.update({
  id: '/wishlist',
  path: '/wishlist',
  getParentRoute: () => rootRouteImport,
} as any)

const WholesaleRoute = WholesaleRouteImport.update({
  id: '/wholesale',
  path: '/wholesale',
  getParentRoute: () => rootRouteImport,
} as any)

const TermsConditionsRoute = TermsConditionsRouteImport.update({
  id: '/terms-conditions',
  path: '/terms-conditions',
  getParentRoute: () => rootRouteImport,
} as any)

const ShippingPolicyRoute = ShippingPolicyRouteImport.update({
  id: '/shipping-policy',
  path: '/shipping-policy',
  getParentRoute: () => rootRouteImport,
} as any)

const SearchRoute = SearchRouteImport.update({
  id: '/search',
  path: '/search',
  getParentRoute: () => rootRouteImport,
} as any)

const ReturnsRefundPolicyRoute = ReturnsRefundPolicyRouteImport.update({
  id: '/returns-refund-policy',
  path: '/returns-refund-policy',
  getParentRoute: () => rootRouteImport,
} as any)

const ProfileRoute = ProfileRouteImport.update({
  id: '/profile',
  path: '/profile',
  getParentRoute: () => rootRouteImport,
} as any)

const PrivacyPolicyRoute = PrivacyPolicyRouteImport.update({
  id: '/privacy-policy',
  path: '/privacy-policy',
  getParentRoute: () => rootRouteImport,
} as any)

const OrderTrackingRoute = OrderTrackingRouteImport.update({
  id: '/order-tracking',
  path: '/order-tracking',
  getParentRoute: () => rootRouteImport,
} as any)

const OrderConfirmationRoute = OrderConfirmationRouteImport.update({
  id: '/order-confirmation',
  path: '/order-confirmation',
  getParentRoute: () => rootRouteImport,
} as any)

const KiteGuideRoute = KiteGuideRouteImport.update({
  id: '/kite-guide',
  path: '/kite-guide',
  getParentRoute: () => rootRouteImport,
} as any)

const FestivalCollectionsRoute = FestivalCollectionsRouteImport.update({
  id: '/festival-collections',
  path: '/festival-collections',
  getParentRoute: () => rootRouteImport,
} as any)

const FaqRoute = FaqRouteImport.update({
  id: '/faq',
  path: '/faq',
  getParentRoute: () => rootRouteImport,
} as any)

const ContactUsRoute = ContactUsRouteImport.update({
  id: '/contact-us',
  path: '/contact-us',
  getParentRoute: () => rootRouteImport,
} as any)

const CheckoutRoute = CheckoutRouteImport.update({
  id: '/checkout',
  path: '/checkout',
  getParentRoute: () => rootRouteImport,
} as any)

const CategoriesRoute = CategoriesRouteImport.update({
  id: '/categories',
  path: '/categories',
  getParentRoute: () => rootRouteImport,
} as any)

const CartRoute = CartRouteImport.update({
  id: '/cart',
  path: '/cart',
  getParentRoute: () => rootRouteImport,
} as any)

const BulkOrderRoute = BulkOrderRouteImport.update({
  id: '/bulk-order',
  path: '/bulk-order',
  getParentRoute: () => rootRouteImport,
} as any)

const AboutUsRoute = AboutUsRouteImport.update({
  id: '/about-us',
  path: '/about-us',
  getParentRoute: () => rootRouteImport,
} as any)

const IndexRoute = IndexRouteImport.update({
  id: '/',
  path: '/',
  getParentRoute: () => rootRouteImport,
} as any)

const ProductSlugRoute = ProductSlugRouteImport.update({
  id: '/product/$slug',
  path: '/product/$slug',
  getParentRoute: () => rootRouteImport,
} as any)

const CategorySlugRoute = CategorySlugRouteImport.update({
  id: '/category/$slug',
  path: '/category/$slug',
  getParentRoute: () => rootRouteImport,
} as any)

export interface FileRoutesByFullPath {
  '/': typeof IndexRoute
  '/about-us': typeof AboutUsRoute
  '/bulk-order': typeof BulkOrderRoute
  '/cart': typeof CartRoute
  '/categories': typeof CategoriesRoute
  '/checkout': typeof CheckoutRoute
  '/contact-us': typeof ContactUsRoute
  '/faq': typeof FaqRoute
  '/festival-collections': typeof FestivalCollectionsRoute
  '/kite-guide': typeof KiteGuideRoute
  '/order-confirmation': typeof OrderConfirmationRoute
  '/order-tracking': typeof OrderTrackingRoute
  '/privacy-policy': typeof PrivacyPolicyRoute
  '/profile': typeof ProfileRoute
  '/returns-refund-policy': typeof ReturnsRefundPolicyRoute
  '/search': typeof SearchRoute
  '/shipping-policy': typeof ShippingPolicyRoute
  '/terms-conditions': typeof TermsConditionsRoute
  '/wholesale': typeof WholesaleRoute
  '/wishlist': typeof WishlistRoute
  '/category/$slug': typeof CategorySlugRoute
  '/product/$slug': typeof ProductSlugRoute
}

export interface FileRoutesByTo {
  '/': typeof IndexRoute
  '/about-us': typeof AboutUsRoute
  '/bulk-order': typeof BulkOrderRoute
  '/cart': typeof CartRoute
  '/categories': typeof CategoriesRoute
  '/checkout': typeof CheckoutRoute
  '/contact-us': typeof ContactUsRoute
  '/faq': typeof FaqRoute
  '/festival-collections': typeof FestivalCollectionsRoute
  '/kite-guide': typeof KiteGuideRoute
  '/order-confirmation': typeof OrderConfirmationRoute
  '/order-tracking': typeof OrderTrackingRoute
  '/privacy-policy': typeof PrivacyPolicyRoute
  '/profile': typeof ProfileRoute
  '/returns-refund-policy': typeof ReturnsRefundPolicyRoute
  '/search': typeof SearchRoute
  '/shipping-policy': typeof ShippingPolicyRoute
  '/terms-conditions': typeof TermsConditionsRoute
  '/wholesale': typeof WholesaleRoute
  '/wishlist': typeof WishlistRoute
  '/category/$slug': typeof CategorySlugRoute
  '/product/$slug': typeof ProductSlugRoute
}

export interface FileRoutesById {
  __root__: typeof rootRouteImport
  '/': typeof IndexRoute
  '/about-us': typeof AboutUsRoute
  '/bulk-order': typeof BulkOrderRoute
  '/cart': typeof CartRoute
  '/categories': typeof CategoriesRoute
  '/checkout': typeof CheckoutRoute
  '/contact-us': typeof ContactUsRoute
  '/faq': typeof FaqRoute
  '/festival-collections': typeof FestivalCollectionsRoute
  '/kite-guide': typeof KiteGuideRoute
  '/order-confirmation': typeof OrderConfirmationRoute
  '/order-tracking': typeof OrderTrackingRoute
  '/privacy-policy': typeof PrivacyPolicyRoute
  '/profile': typeof ProfileRoute
  '/returns-refund-policy': typeof ReturnsRefundPolicyRoute
  '/search': typeof SearchRoute
  '/shipping-policy': typeof ShippingPolicyRoute
  '/terms-conditions': typeof TermsConditionsRoute
  '/wholesale': typeof WholesaleRoute
  '/wishlist': typeof WishlistRoute
  '/category/$slug': typeof CategorySlugRoute
  '/product/$slug': typeof ProductSlugRoute
}

export interface FileRouteTypes {
  fileRoutesByFullPath: FileRoutesByFullPath
  fullPaths:
    | '/'
    | '/about-us'
    | '/bulk-order'
    | '/cart'
    | '/categories'
    | '/checkout'
    | '/contact-us'
    | '/faq'
    | '/festival-collections'
    | '/kite-guide'
    | '/order-confirmation'
    | '/order-tracking'
    | '/privacy-policy'
    | '/profile'
    | '/returns-refund-policy'
    | '/search'
    | '/shipping-policy'
    | '/terms-conditions'
    | '/wholesale'
    | '/wishlist'
    | '/category/$slug'
    | '/product/$slug'
  fileRoutesByTo: FileRoutesByTo
  to:
    | '/'
    | '/about-us'
    | '/bulk-order'
    | '/cart'
    | '/categories'
    | '/checkout'
    | '/contact-us'
    | '/faq'
    | '/festival-collections'
    | '/kite-guide'
    | '/order-confirmation'
    | '/order-tracking'
    | '/privacy-policy'
    | '/profile'
    | '/returns-refund-policy'
    | '/search'
    | '/shipping-policy'
    | '/terms-conditions'
    | '/wholesale'
    | '/wishlist'
    | '/category/$slug'
    | '/product/$slug'
  id:
    | '__root__'
    | '/'
    | '/about-us'
    | '/bulk-order'
    | '/cart'
    | '/categories'
    | '/checkout'
    | '/contact-us'
    | '/faq'
    | '/festival-collections'
    | '/kite-guide'
    | '/order-confirmation'
    | '/order-tracking'
    | '/privacy-policy'
    | '/profile'
    | '/returns-refund-policy'
    | '/search'
    | '/shipping-policy'
    | '/terms-conditions'
    | '/wholesale'
    | '/wishlist'
    | '/category/$slug'
    | '/product/$slug'
  fileRoutesById: FileRoutesById
}

export interface RootRouteChildren {
  IndexRoute: typeof IndexRoute
  AboutUsRoute: typeof AboutUsRoute
  BulkOrderRoute: typeof BulkOrderRoute
  CartRoute: typeof CartRoute
  CategoriesRoute: typeof CategoriesRoute
  CheckoutRoute: typeof CheckoutRoute
  ContactUsRoute: typeof ContactUsRoute
  FaqRoute: typeof FaqRoute
  FestivalCollectionsRoute: typeof FestivalCollectionsRoute
  KiteGuideRoute: typeof KiteGuideRoute
  OrderConfirmationRoute: typeof OrderConfirmationRoute
  OrderTrackingRoute: typeof OrderTrackingRoute
  PrivacyPolicyRoute: typeof PrivacyPolicyRoute
  ProfileRoute: typeof ProfileRoute
  ReturnsRefundPolicyRoute: typeof ReturnsRefundPolicyRoute
  SearchRoute: typeof SearchRoute
  ShippingPolicyRoute: typeof ShippingPolicyRoute
  TermsConditionsRoute: typeof TermsConditionsRoute
  WholesaleRoute: typeof WholesaleRoute
  WishlistRoute: typeof WishlistRoute
  CategorySlugRoute: typeof CategorySlugRoute
  ProductSlugRoute: typeof ProductSlugRoute
}

const rootRouteChildren: RootRouteChildren = {
  IndexRoute: IndexRoute,
  AboutUsRoute: AboutUsRoute,
  BulkOrderRoute: BulkOrderRoute,
  CartRoute: CartRoute,
  CategoriesRoute: CategoriesRoute,
  CheckoutRoute: CheckoutRoute,
  ContactUsRoute: ContactUsRoute,
  FaqRoute: FaqRoute,
  FestivalCollectionsRoute: FestivalCollectionsRoute,
  KiteGuideRoute: KiteGuideRoute,
  OrderConfirmationRoute: OrderConfirmationRoute,
  OrderTrackingRoute: OrderTrackingRoute,
  PrivacyPolicyRoute: PrivacyPolicyRoute,
  ProfileRoute: ProfileRoute,
  ReturnsRefundPolicyRoute: ReturnsRefundPolicyRoute,
  SearchRoute: SearchRoute,
  ShippingPolicyRoute: ShippingPolicyRoute,
  TermsConditionsRoute: TermsConditionsRoute,
  WholesaleRoute: WholesaleRoute,
  WishlistRoute: WishlistRoute,
  CategorySlugRoute: CategorySlugRoute,
  ProductSlugRoute: ProductSlugRoute,
}

export const routeTree = rootRouteImport
  ._addFileChildren(rootRouteChildren)
  ._addFileTypes<FileRouteTypes>()
