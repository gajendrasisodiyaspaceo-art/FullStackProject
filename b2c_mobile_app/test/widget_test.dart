import 'package:flutter_test/flutter_test.dart';
import 'package:b2c_mobile_app/app.dart';

void main() {
  testWidgets('App launches', (WidgetTester tester) async {
    await tester.pumpWidget(const NaelStoreApp());
    expect(find.text('NAEL STORE'), findsOneWidget);
  });
}
