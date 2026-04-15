import 'package:flutter/foundation.dart';
import 'package:b2c_mobile_app/models/return_model.dart';
import 'package:b2c_mobile_app/services/return_service.dart';

class ReturnProvider extends ChangeNotifier {
  final ReturnService _returnService = ReturnService();

  List<ReturnModel> _returns = [];
  ReturnModel? _selectedReturn;
  bool _isLoading = false;
  String? _error;

  List<ReturnModel> get returns => _returns;
  ReturnModel? get selectedReturn => _selectedReturn;
  bool get isLoading => _isLoading;
  String? get error => _error;

  /// Fetches the list of returns for the current user.
  Future<void> getReturns({String? status}) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _returnService.getReturns(status: status);
      final data = response.data['data'] ?? response.data;
      final List<dynamic> returnList =
          data is List ? data : (data['returns'] ?? []);

      _returns = returnList
          .map((json) => ReturnModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Fetches detailed information for a single return by return number.
  Future<void> getReturnDetail(String returnNumber) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _returnService.getReturnDetail(returnNumber);
      final data = response.data['data'] ?? response.data;

      _selectedReturn = ReturnModel.fromJson(data as Map<String, dynamic>);
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Creates a new return request with the given data. Returns the created
  /// return on success, or null on failure.
  Future<ReturnModel?> createReturn(Map<String, dynamic> data) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _returnService.createReturn(data);
      final responseData = response.data['data'] ?? response.data;

      final returnModel =
          ReturnModel.fromJson(responseData as Map<String, dynamic>);

      // Add the new return to the beginning of the returns list
      _returns.insert(0, returnModel);

      return returnModel;
    } catch (e) {
      _error = _extractErrorMessage(e);
      return null;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Clears the selected return.
  void clearSelectedReturn() {
    _selectedReturn = null;
    notifyListeners();
  }

  /// Clears any currently stored error message.
  void clearError() {
    _error = null;
    notifyListeners();
  }

  /// Extracts a human-readable error message from an exception.
  String _extractErrorMessage(dynamic e) {
    try {
      final dynamic dioError = e;
      if (dioError.response?.data != null) {
        final data = dioError.response!.data;
        if (data is Map<String, dynamic>) {
          return data['message'] as String? ??
              data['error'] as String? ??
              e.toString();
        }
      }
      if (dioError.message != null) {
        return dioError.message as String;
      }
    } catch (_) {
      // Fall through to default
    }
    return e.toString();
  }
}
