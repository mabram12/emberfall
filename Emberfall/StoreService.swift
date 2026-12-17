import StoreKit

/// Monetisation hook. The product ID below needs to be created in App Store
/// Connect before purchases work; until then the button reports "coming soon".
/// Sideloaded builds can't make real purchases, so this is wiring for a future
/// App Store release (e.g. a "Supporter Pack" or a paid unlock for new areas).
@MainActor
final class StoreService {
    static let shared = StoreService()
    static let supporterPackID = "com.mabram12.emberfall.supporter"

    private(set) var products: [Product] = []

    var isSupporter: Bool { UserDefaults.standard.bool(forKey: "ef.supporter") }

    func loadProducts() async {
        do {
            products = try await Product.products(for: [StoreService.supporterPackID])
        } catch {
            products = []
        }
    }

    func buySupporterPack() async -> String {
        if products.isEmpty { await loadProducts() }
        guard let product = products.first else { return "Supporter Pack coming soon!" }
        do {
            let result = try await product.purchase()
            switch result {
            case .success(let verification):
                if case .verified(let transaction) = verification {
                    await transaction.finish()
                    UserDefaults.standard.set(true, forKey: "ef.supporter")
                    return "Thank you for supporting Emberfall!"
                }
                return "Purchase could not be verified"
            case .userCancelled:
                return "Purchase cancelled"
            case .pending:
                return "Purchase pending"
            @unknown default:
                return "Purchase unavailable"
            }
        } catch {
            return "Purchase failed"
        }
    }
}
