import 'dart:io';
import 'package:dio/dio.dart';
import 'api_client.dart';

class UploadService {
  static final UploadService _instance = UploadService._internal();
  factory UploadService() => _instance;
  UploadService._internal();

  Future<String> uploadImage(File imageFile) async {
    final formData = FormData.fromMap({
      'image': await MultipartFile.fromFile(
        imageFile.path,
        filename: imageFile.path.split('/').last,
      ),
    });
    final response = await ApiClient.instance.dio.post(
      '/upload',
      data: formData,
      options: Options(contentType: 'multipart/form-data'),
    );
    return response.data['data']['url'] as String;
  }
}
