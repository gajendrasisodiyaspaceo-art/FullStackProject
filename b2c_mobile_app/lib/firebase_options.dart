import 'package:firebase_core/firebase_core.dart' show FirebaseOptions;
import 'package:flutter/foundation.dart'
    show defaultTargetPlatform, TargetPlatform;

class DefaultFirebaseOptions {
  static FirebaseOptions get currentPlatform {
    switch (defaultTargetPlatform) {
      case TargetPlatform.android:
        return android;
      case TargetPlatform.iOS:
        return ios;
      default:
        throw UnsupportedError(
          'DefaultFirebaseOptions are not supported for this platform.',
        );
    }
  }

  static const FirebaseOptions android = FirebaseOptions(
    apiKey: 'AIzaSyBHSAZt4D4Fkp3KdIZieOu70g7qHgRqA7Q',
    appId: '1:416368875633:android:348fb0743e74ba81f3e3d0',
    messagingSenderId: '416368875633',
    projectId: 'e2c-project',
    storageBucket: 'e2c-project.firebasestorage.app',
  );

  static const FirebaseOptions ios = FirebaseOptions(
    apiKey: 'AIzaSyCGP2Cq6zGzgc_N_rRDygUjH58jPADqA0c',
    appId: '1:416368875633:ios:a0245e66a552476df3e3d0',
    messagingSenderId: '416368875633',
    projectId: 'e2c-project',
    storageBucket: 'e2c-project.firebasestorage.app',
    iosBundleId: 'com.example.b2cMobileApp',
  );
}
